import crypto from "crypto";

const SERVICE = "dynamodb";
const DYNAMODB_TARGET = "DynamoDB_20120810";
const DEFAULT_REGION = "eu-north-1";
const DEFAULT_SCAN_LIMIT = 25;

function getEnv(name) {
  const value = process.env[name];
  return value && value.trim() ? value.trim() : "";
}

function getConfig() {
  return {
    region: getEnv("AWS_REGION") || getEnv("AWS_DEFAULT_REGION") || DEFAULT_REGION,
    accessKeyId: getEnv("AWS_ACCESS_KEY_ID"),
    secretAccessKey: getEnv("AWS_SECRET_ACCESS_KEY"),
    sessionToken: getEnv("AWS_SESSION_TOKEN"),
    tableName: getEnv("DYNAMODB_TABLE_NAME"),
    indexName: getEnv("DYNAMODB_INDEX_NAME"),
    partitionKey: getEnv("DYNAMODB_PARTITION_KEY"),
    partitionValue: getEnv("DYNAMODB_PARTITION_VALUE"),
    timestampAttribute: getEnv("DYNAMODB_TIMESTAMP_ATTRIBUTE") || "timestamp",
    scanLimit: Number(getEnv("DYNAMODB_SCAN_LIMIT")) || DEFAULT_SCAN_LIMIT
  };
}

export function getDynamoDbConfigStatus() {
  const config = getConfig();
  const required = {
    AWS_ACCESS_KEY_ID: config.accessKeyId,
    AWS_SECRET_ACCESS_KEY: config.secretAccessKey,
    DYNAMODB_TABLE_NAME: config.tableName
  };

  const missing = Object.entries(required)
    .filter(([, value]) => !value)
    .map(([name]) => name);

  return {
    configured: missing.length === 0,
    missing,
    region: config.region,
    tableName: config.tableName || null,
    mode: config.partitionKey && config.partitionValue ? "query" : "scan"
  };
}

function sha256(value) {
  return crypto.createHash("sha256").update(value, "utf8").digest("hex");
}

function hmac(key, value, encoding) {
  return crypto.createHmac("sha256", key).update(value, "utf8").digest(encoding);
}

function getSigningKey(secretAccessKey, dateStamp, region) {
  const kDate = hmac(`AWS4${secretAccessKey}`, dateStamp);
  const kRegion = hmac(kDate, region);
  const kService = hmac(kRegion, SERVICE);
  return hmac(kService, "aws4_request");
}

function getAmzDate(date) {
  return date.toISOString().replace(/[:-]|\.\d{3}/g, "");
}

function signDynamoDbRequest({ config, operation, payload }) {
  const now = new Date();
  const amzDate = getAmzDate(now);
  const dateStamp = amzDate.slice(0, 8);
  const host = `${SERVICE}.${config.region}.amazonaws.com`;
  const payloadHash = sha256(payload);

  const headers = {
    "content-type": "application/x-amz-json-1.0",
    host,
    "x-amz-date": amzDate,
    "x-amz-target": `${DYNAMODB_TARGET}.${operation}`
  };

  if (config.sessionToken) {
    headers["x-amz-security-token"] = config.sessionToken;
  }

  const headerNames = Object.keys(headers).sort();
  const canonicalHeaders = headerNames.map((name) => `${name}:${headers[name]}\n`).join("");
  const signedHeaders = headerNames.join(";");
  const canonicalRequest = [
    "POST",
    "/",
    "",
    canonicalHeaders,
    signedHeaders,
    payloadHash
  ].join("\n");

  const credentialScope = `${dateStamp}/${config.region}/${SERVICE}/aws4_request`;
  const stringToSign = [
    "AWS4-HMAC-SHA256",
    amzDate,
    credentialScope,
    sha256(canonicalRequest)
  ].join("\n");

  const signature = hmac(
    getSigningKey(config.secretAccessKey, dateStamp, config.region),
    stringToSign,
    "hex"
  );

  return {
    endpoint: `https://${host}/`,
    headers: {
      ...headers,
      Authorization: `AWS4-HMAC-SHA256 Credential=${config.accessKeyId}/${credentialScope}, SignedHeaders=${signedHeaders}, Signature=${signature}`
    }
  };
}

function toDynamoValue(value) {
  const numeric = Number(value);
  if (Number.isFinite(numeric) && String(value).trim() !== "") {
    return { N: String(numeric) };
  }

  return { S: String(value) };
}

function buildReadRequest(config) {
  if (config.partitionKey && config.partitionValue) {
    const body = {
      TableName: config.tableName,
      Limit: 1,
      ScanIndexForward: false,
      KeyConditionExpression: "#pk = :pk",
      ExpressionAttributeNames: {
        "#pk": config.partitionKey
      },
      ExpressionAttributeValues: {
        ":pk": toDynamoValue(config.partitionValue)
      }
    };

    if (config.indexName) {
      body.IndexName = config.indexName;
    }

    return { operation: "Query", body, mode: "query" };
  }

  return {
    operation: "Scan",
    body: {
      TableName: config.tableName,
      Limit: Math.max(1, Math.min(config.scanLimit, 100))
    },
    mode: "scan"
  };
}

async function sendDynamoDb(operation, body, config) {
  const payload = JSON.stringify(body);
  const signed = signDynamoDbRequest({ config, operation, payload });

  const response = await fetch(signed.endpoint, {
    method: "POST",
    headers: signed.headers,
    body: payload,
    cache: "no-store"
  });

  const text = await response.text();
  const data = text ? JSON.parse(text) : {};

  if (!response.ok) {
    const message = data.message || data.__type || `DynamoDB ${operation} failed`;
    throw new Error(message);
  }

  return data;
}

function fromDynamoValue(value) {
  if (!value || typeof value !== "object") return value;
  if ("S" in value) return value.S;
  if ("N" in value) return Number(value.N);
  if ("BOOL" in value) return value.BOOL;
  if ("NULL" in value) return null;
  if ("M" in value) return fromDynamoItem(value.M);
  if ("L" in value) return value.L.map(fromDynamoValue);
  if ("SS" in value) return value.SS;
  if ("NS" in value) return value.NS.map(Number);
  return value;
}

function fromDynamoItem(item) {
  return Object.fromEntries(
    Object.entries(item || {}).map(([key, value]) => [key, fromDynamoValue(value)])
  );
}

function readAny(item, keys) {
  for (const key of keys) {
    if (item[key] !== undefined && item[key] !== null && item[key] !== "") {
      return item[key];
    }
  }
  return null;
}

function toNumber(value) {
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

function toBoolean(value) {
  if (typeof value === "boolean") return value;
  if (typeof value === "number") return value !== 0;
  if (typeof value === "string") {
    const normalized = value.toLowerCase();
    return normalized === "true" || normalized === "1" || normalized === "yes";
  }
  return false;
}

function normalizeTimestamp(value) {
  if (value === null || value === undefined || value === "") return null;

  if (typeof value === "number") {
    const milliseconds = value < 10000000000 ? value * 1000 : value;
    return new Date(milliseconds).toISOString();
  }

  const parsed = Date.parse(value);
  return Number.isNaN(parsed) ? String(value) : new Date(parsed).toISOString();
}

function timestampMillis(item, preferredKey) {
  const value = readAny(item, [preferredKey, "timestamp", "createdAt", "updatedAt", "ts", "time"]);
  if (typeof value === "number") {
    return value < 10000000000 ? value * 1000 : value;
  }

  const parsed = Date.parse(value);
  return Number.isNaN(parsed) ? 0 : parsed;
}

function deriveStatus({ level, leak, waterTemp }) {
  if (leak) return { status: "critical", statusText: "Leak detected" };
  if (waterTemp !== null && waterTemp > 98) return { status: "critical", statusText: "Water temperature high" };
  if (level !== null && level < 30) return { status: "warning", statusText: "Low water level" };
  return { status: "normal", statusText: "Normal operation" };
}

function normalizeSensorItem(item, timestampAttribute) {
  const level = toNumber(readAny(item, ["level", "levelPercent", "waterLevel"]));
  const waterTemp = toNumber(readAny(item, ["waterTemp", "waterTemperature", "temperature"]));
  const leak = toBoolean(readAny(item, ["leak", "leakDetected", "isLeak"]));
  const timestampRaw = readAny(item, [timestampAttribute, "timestamp", "createdAt", "updatedAt", "ts", "time"]);
  const status = deriveStatus({ level, leak, waterTemp });

  return {
    user: readAny(item, ["user", "userID", "userId", "uid"]) || "NONE",
    deviceId: readAny(item, ["deviceId", "thingName", "clientId", "machineId"]) || "BrewIQ_Device",
    airTemp: toNumber(readAny(item, ["airTemp", "airTemperature", "ambientTemp"])),
    humidity: toNumber(readAny(item, ["humidity", "airHumidity"])),
    waterTemp,
    level,
    leak,
    timestamp: normalizeTimestamp(timestampRaw),
    ...status
  };
}

function pickLatest(items, timestampAttribute) {
  if (items.length <= 1) return items[0] || null;

  return [...items].sort(
    (a, b) => timestampMillis(b, timestampAttribute) - timestampMillis(a, timestampAttribute)
  )[0];
}

export async function fetchLatestSensorReading() {
  const config = getConfig();
  const status = getDynamoDbConfigStatus();

  if (!status.configured) {
    throw new Error(`Missing AWS configuration: ${status.missing.join(", ")}`);
  }

  const request = buildReadRequest(config);
  const data = await sendDynamoDb(request.operation, request.body, config);
  const items = (data.Items || []).map(fromDynamoItem);
  const latest = pickLatest(items, config.timestampAttribute);

  return {
    mode: request.mode,
    count: items.length,
    reading: latest ? normalizeSensorItem(latest, config.timestampAttribute) : null,
    raw: latest
  };
}
