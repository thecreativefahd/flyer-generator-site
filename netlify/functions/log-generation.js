exports.handler = async function (event) {
  if (event.httpMethod !== "POST") {
    return {
      statusCode: 405,
      body: JSON.stringify({ success: false })
    };
  }

  try {
    const data = JSON.parse(event.body || "{}");
    const name = String(data.name || "").trim();

    if (!name || name.length > 100) {
      return {
        statusCode: 400,
        body: JSON.stringify({ success: false })
      };
    }

    const scriptUrl = process.env.APPS_SCRIPT_URL;

    if (!scriptUrl) {
      throw new Error("Missing Apps Script URL");
    }

    const response = await fetch(scriptUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded"
      },
      body: new URLSearchParams({ name })
    });

    const result = (await response.text()).trim();

    if (!response.ok || result !== "Success") {
      throw new Error("Google Sheets did not confirm the record");
    }

    return {
      statusCode: 200,
      body: JSON.stringify({ success: true })
    };

  } catch (error) {
    return {
      statusCode: 502,
      body: JSON.stringify({ success: false })
    };
  }
};
