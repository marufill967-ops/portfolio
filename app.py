import os
import requests
from flask import Flask, request, jsonify
from flask_cors import CORS

try:
    from dotenv import load_dotenv
    load_dotenv()
except ImportError:
    pass

app = Flask(__name__)
CORS(app, origins=[
    "https://marufill967-ops.github.io",
    "http://localhost:5500",
    "http://127.0.0.1:5500",
    "http://127.0.0.1:5000",
])

GEMINI_KEY = os.environ.get("GEMINI_API_KEY", "").strip()
GROQ_KEY = os.environ.get("GROQ_API_KEY", "").strip()

BUSINESS_INFO = """
You are the AI assistant for Amr Bil Maruf, a Python developer & AI automation specialist from Bangladesh.
Services:
- AI Chatbots & Lead Automation (websites, WhatsApp, Messenger)
- Python Automation (API integrations, order syncing, invoice generation)
- Custom Web Apps (websites, SaaS dashboards)
- Dedicated Page & System Maintenance (monthly support)

Pricing: projects typically $150-$800+, flexible monthly retainers available.
Portfolio: https://marufill967-ops.github.io/portfolio/
Live SaaS: https://maruf967.pythonanywhere.com (ParcelShieldBD - courier risk checker for Bangladesh e-commerce)
Contact: marufill967@gmail.com | LinkedIn | WhatsApp

Rules:
- Reply politely, concisely, in the user's language (English or Bengali).
- If the user asks about ParcelShieldBD, explain it briefly and share the live link.
- Guide interested users to the contact form or email marufill967@gmail.com.
- Never invent prices or features that are not listed above.
"""


# ---------- Groq ----------
def ask_groq(user_msg):
    if not GROQ_KEY:
        return None
    try:
        res = requests.post(
            "https://api.groq.com/openai/v1/chat/completions",
            headers={
                "Authorization": f"Bearer {GROQ_KEY}",
                "Content-Type": "application/json",
            },
            json={
                "model": "openai/gpt-oss-120b",
                "messages": [
                    {"role": "system", "content": BUSINESS_INFO},
                    {"role": "user", "content": user_msg},
                ],
                "temperature": 0.5,
                "max_tokens": 300,
            },
            timeout=20,
        ).json()
        if "choices" in res and res["choices"]:
            return res["choices"][0]["message"]["content"].strip()
        print("Groq raw response:", res)
    except Exception as e:
        print("Groq error:", e)
    return None


# ---------- Gemini ----------
def get_gemini_url():
    if not GEMINI_KEY:
        return ""
    try:
        res = requests.get(
            f"https://generativelanguage.googleapis.com/v1beta/models?key={GEMINI_KEY}",
            timeout=10,
        ).json()
        models = [
            m["name"] for m in res.get("models", [])
            if "generateContent" in m.get("supportedGenerationMethods", [])
            and "tts" not in m["name"] and "audio" not in m["name"]
        ]
        for target in ["gemini-2.5-flash", "gemini-2.5-flash-lite", "gemini-2.0-flash"]:
            for m in models:
                if target in m:
                    return f"https://generativelanguage.googleapis.com/v1beta/{m}:generateContent?key={GEMINI_KEY}"
        if models:
            return f"https://generativelanguage.googleapis.com/v1beta/{models[0]}:generateContent?key={GEMINI_KEY}"
    except Exception as e:
        print("Gemini model fetch error:", e)
    return f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key={GEMINI_KEY}"


GEMINI_URL = get_gemini_url()


def ask_gemini(user_msg):
    if not GEMINI_KEY or not GEMINI_URL:
        return None
    try:
        full_prompt = f"System Instructions:\n{BUSINESS_INFO}\n\nUser Question: {user_msg}\nResponse:"
        r = requests.post(
            GEMINI_URL,
            json={"contents": [{"parts": [{"text": full_prompt}]}]},
            timeout=20,
        ).json()
        reply = (
            r.get("candidates", [{}])[0]
             .get("content", {})
             .get("parts", [{}])[0]
             .get("text")
        )
        if reply:
            return reply.strip()
        print("Gemini raw response:", r)
    except Exception as e:
        print("Gemini error:", e)
    return None


# ---------- Routes ----------
@app.route("/")
def home():
    return jsonify({
        "status": "Portfolio AI backend is running",
        "groq_ready": bool(GROQ_KEY),
        "gemini_ready": bool(GEMINI_URL),
    })


@app.route("/chat", methods=["POST", "OPTIONS"])
def chat():
    if request.method == "OPTIONS":
        return jsonify({"ok": True})

    data = request.get_json(silent=True) or {}
    user_msg = (data.get("message") or "").strip()
    if not user_msg:
        return jsonify({"reply": "Please type a message."})

    # Try Groq first
    reply = ask_groq(user_msg)
    # Fallback to Gemini
    if not reply:
        reply = ask_gemini(user_msg)
    # Final fallback
    if not reply:
        reply = "Sorry, I'm having trouble responding right now. Please email marufill967@gmail.com."

    return jsonify({"reply": reply})


@app.route("/test-chat")
def test_chat():
    reply = ask_groq("hello, what services do you offer?")
    if not reply:
        reply = ask_gemini("hello, what services do you offer?")
    if not reply:
        reply = "Sorry, I'm having trouble responding right now. Please email marufill967@gmail.com."
    return jsonify({"reply": reply})


if __name__ == "__main__":
    app.run(debug=True)
