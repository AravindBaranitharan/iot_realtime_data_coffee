import { NextResponse } from "next/server";
import { fetchLatestSensorReading, getDynamoDbConfigStatus } from "@/app/lib/dynamoSensor";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const noStoreHeaders = {
  "Cache-Control": "no-store, max-age=0"
};

export async function GET() {
  const configStatus = getDynamoDbConfigStatus();

  if (!configStatus.configured) {
    return NextResponse.json(
      {
        ok: false,
        configured: false,
        message: "DynamoDB is not configured. Add the missing environment variables and restart Next.js.",
        missing: configStatus.missing,
        mode: configStatus.mode
      },
      { status: 200, headers: noStoreHeaders }
    );
  }

  try {
    const result = await fetchLatestSensorReading();

    return NextResponse.json(
      {
        ok: true,
        configured: true,
        fetchedAt: new Date().toISOString(),
        ...result
      },
      { headers: noStoreHeaders }
    );
  } catch (error) {
    console.error("Failed to fetch IoT reading from DynamoDB", error);

    return NextResponse.json(
      {
        ok: false,
        configured: true,
        message: error instanceof Error ? error.message : "Failed to fetch IoT reading from DynamoDB"
      },
      { status: 500, headers: noStoreHeaders }
    );
  }
}
