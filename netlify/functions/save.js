// netlify/functions/save.js

import { createClient } from "@netlify/blobs";
import { nanoid } from "nanoid";

export const handler = async (event) => {
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, body: "Method Not Allowed" };
  }

  try {
    const body = JSON.parse(event.body);
    const id = nanoid(10);

    const client = createClient({
      token: process.env.NETLIFY_BLOBS_TOKEN,
    });

    await client.set(`wa-data/${id}.json`, JSON.stringify(body));

    return {
      statusCode: 200,
      body: JSON.stringify({ id }),
    };

  } catch (err) {
    return {
      statusCode: 500,
      body: "Error: " + err.toString(),
    };
  }
};
