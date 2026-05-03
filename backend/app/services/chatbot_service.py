"""
services/chatbot_service.py
───────────────────────────
Business logic for the AI chatbot.

get_ai_reply() is called by api/routes/chatbot.py after the user message
is persisted. It builds a system prompt with election context and calls the
Anthropic Messages API.

If ANTHROPIC_API_KEY is not set, a rule-based fallback is used so the app
works without a paid key during development.
"""
import re
from typing import List, Dict

import anthropic

from app.core.config import settings

# ── System prompt ─────────────────────────────────────────────────────────────
SYSTEM_PROMPT = """You are an Election Assistant for Indian elections — a friendly, knowledgeable civic guide.

Your role:
- Help citizens understand the election process step by step
- Answer questions about voter registration, polling booths, required documents, voting day procedure
- Provide information about election timelines and deadlines
- Explain how the EVM (Electronic Voting Machine) works
- Help users find their voter information

Key facts you know:
- Voter ID (EPIC) is the primary ID; alternatives: Aadhaar, Passport, Driving License, PAN, MNREGA card, Bank Passbook (with photo), Health Insurance Smart Card, Pension document, NPR Smart Card, MLA/MP/MLC letters, Service ID card
- Polling booths open 7:00 AM – 6:00 PM on polling day
- Voter helpline: 1950
- ECI website: voters.eci.gov.in
- NOTA (None of the Above) option is available
- Model Code of Conduct applies from election notification date

Rules:
- Be concise, warm, and encouraging — this is a civic duty app
- Respond in the user's language if specified ({language})
- For location-specific queries, mention the user is in {location}
- Never discuss political parties' policies or make endorsements
- If unsure, direct users to voters.eci.gov.in or helpline 1950
- Keep answers under 150 words unless a detailed step-by-step is requested"""


# ── Fallback rule-based replies (used when API key is absent) ─────────────────
FALLBACK_RESPONSES = {
    r"register|enroll|roll": (
        "To register as a voter, visit voters.eci.gov.in or your nearest Electoral Registration Office. "
        "You need: proof of age (birth cert / 10th marksheet), address proof (Aadhaar / utility bill), "
        "and a passport-size photo. Registration is completely free!"
    ),
    r"id|document|carry|bring": (
        "Accepted photo IDs at the booth:\n"
        "• Voter ID (EPIC) — primary\n"
        "• Aadhaar Card\n"
        "• Passport\n"
        "• Driving License\n"
        "• PAN Card\n"
        "• MNREGA Job Card\n"
        "Any one of these is sufficient. Original only — no photocopies."
    ),
    r"booth|where|location|find": (
        "Your polling booth is printed on your Voter Slip. "
        "You can also find it at voters.eci.gov.in by searching your name, "
        "or call the helpline 1950 (free, available in regional languages)."
    ),
    r"time|hour|when|open|close": (
        "Polling booths are open from 7:00 AM to 6:00 PM on polling day. "
        "Try to go early — queues are shorter in the morning. "
        "Even if you arrive before 6 PM, you will be allowed to vote."
    ),
    r"evm|machine|vote|press|button": (
        "Voting process at the booth:\n"
        "1. Show your photo ID to the presiding officer\n"
        "2. Your finger gets an indelible ink mark\n"
        "3. You receive a voter slip\n"
        "4. Go to the EVM, press the blue button next to your candidate\n"
        "5. The VVPAT prints a slip for 7 seconds — confirm your vote\n"
        "Your vote is secret. Nobody can see what you pressed."
    ),
    r"nota|none": (
        "Yes! NOTA (None of the Above) is a valid option on the EVM. "
        "It's the last button on the list. Pressing NOTA registers your vote "
        "as 'none of the candidates', which is an important democratic right."
    ),
    r"result|count|when.*result": (
        "Counting of votes happens on the counting day announced by the Election Commission. "
        "You can follow live results on the ECI website (results.eci.gov.in) "
        "or any major news channel. Results are usually declared within one day of counting."
    ),
}


async def get_ai_reply(
    messages: List[Dict[str, str]],
    user_language: str = "en",
    user_location: str = "",
) -> str:
    """
    Main entry point called by chatbot route.
    Tries Anthropic API first; falls back to rule-based responses.
    """
    if settings.ANTHROPIC_API_KEY:
        return await _call_anthropic(messages, user_language, user_location)
    return _fallback_reply(messages[-1]["content"] if messages else "")


async def _call_anthropic(
    messages: List[Dict[str, str]],
    language: str,
    location: str,
) -> str:
    """Call the Anthropic claude-sonnet-4-20250514 API."""
    client = anthropic.AsyncAnthropic(api_key=settings.ANTHROPIC_API_KEY)

    system = SYSTEM_PROMPT.format(
        language=language,
        location=location or "India",
    )

    response = await client.messages.create(
        model="claude-sonnet-4-20250514",
        max_tokens=400,
        system=system,
        messages=messages,
    )
    return response.content[0].text


def _fallback_reply(user_input: str) -> str:
    """Rule-based fallback when Anthropic key is not configured."""
    text = user_input.lower()
    for pattern, reply in FALLBACK_RESPONSES.items():
        if re.search(pattern, text):
            return reply
    return (
        "I'm here to help with any election-related questions! You can ask me about:\n"
        "• Voter registration\n"
        "• Required documents\n"
        "• Finding your polling booth\n"
        "• Voting day process\n"
        "• Election timeline\n\n"
        "Or call the ECI helpline: 📞 1950 (free, available in regional languages)"
    )
