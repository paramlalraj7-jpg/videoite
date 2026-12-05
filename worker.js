export default {
  async fetch(request, env) {
    const cors = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    };

    if (request.method === "OPTIONS") {
      return new Response(null, { headers: cors });
    }

    if (request.method !== "POST") {
      return new Response("videoite API चालू है", { headers: cors });
    }

    try {
      const { prompt } = await request.json();
      if (!prompt) {
        return new Response("प्रॉम्प्ट खाली है", { status: 400, headers: cors });
      }

      const hf = await fetch(
        "https://router.huggingface.co/hf-inference/models/Wan-AI/Wan2.1-T2V-1.3B",
        {
          method: "POST",
          headers: {
            Authorization: "Bearer " + env.HF_TOKEN,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ inputs: prompt }),
        }
      );

      if (!hf.ok) {
        const msg = await hf.text();
        return new Response("HF त्रुटि: " + msg, { status: 502, headers: cors });
      }

      return new Response(hf.body, {
        headers: { ...cors, "Content-Type": "video/mp4" },
      });
    } catch (e) {
      return new Response("गड़बड़: " + e.message, { status: 500, headers: cors });
    }
  },
};
