from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.db.models import Agent, Tenant
from app.services.prompt_builder import build_draft_system_prompt


def seed_demo_data(db: Session) -> None:
    """Seed the two synthetic demo businesses and their draft agents if none exist."""
    existing_count = db.scalar(select(func.count()).select_from(Tenant)) or 0
    if existing_count > 0:
        return

    abc = Tenant(
        name="ABC Electronics",
        industry="Consumer Electronics & Laptops",
        description=(
            "Direct-to-consumer laptop and accessories store offering developer workstations, "
            "ultrabooks, warranty support, and hassle-free returns."
        ),
        website="https://abcelectronics.example",
        timezone="America/New_York",
        supported_languages=["English"],
        support_hours="Mon-Fri 9:00 AM - 6:00 PM EST",
        escalation_process="Escalate billing disputes, shipping damage, or warranty exceptions to Tier-2 Support.",
    )
    greenleaf = Tenant(
        name="GreenLeaf Home Goods",
        industry="Eco-Friendly Home & Smart Appliances",
        description=(
            "Sustainable home appliance brand offering HEPA air purifiers, smart thermostats, "
            "and replacement filters."
        ),
        website="https://greenleafhome.example",
        timezone="America/Los_Angeles",
        supported_languages=["English", "Spanish"],
        support_hours="Mon-Sat 8:00 AM - 7:00 PM PST",
        escalation_process="Transfer hardware safety concerns or wholesale inquiries to a senior home specialist.",
    )

    db.add_all([abc, greenleaf])
    db.flush()

    abc_agent = Agent(
        tenant_id=abc.id,
        name="Nova Support Assistant",
        purpose="Help ABC Electronics customers with laptop catalog questions, warranty, returns, orders, and support tickets.",
        language="English",
        tone="Warm, concise, and professional",
        allowed_topics=["laptop catalog", "warranty coverage", "return policy", "order status", "support tickets"],
        restricted_topics=["medical advice", "competitor pricing", "internal employee records"],
        handoff_rules="Hand off to a human specialist for refund exceptions, damaged deliveries, or direct human requests.",
        is_active=False,
    )
    abc_agent.system_prompt = build_draft_system_prompt(
        tenant=abc,
        name=abc_agent.name,
        purpose=abc_agent.purpose,
        language=abc_agent.language,
        tone=abc_agent.tone,
        allowed_topics=abc_agent.allowed_topics,
        restricted_topics=abc_agent.restricted_topics,
        handoff_rules=abc_agent.handoff_rules,
    )

    greenleaf_agent = Agent(
        tenant_id=greenleaf.id,
        name="LeafCare Guide",
        purpose="Assist GreenLeaf Home Goods customers with air purifiers, filter replacements, orders, and inquiries.",
        language="English",
        tone="Calm, friendly, and clear",
        allowed_topics=["air purifiers", "filter replacements", "smart thermostats", "order status", "product inquiries"],
        restricted_topics=["electrical repairs bypassing safety seals", "financial advice"],
        handoff_rules="Hand off immediately for smoke, overheating, or electrical issues, or if the customer asks for a person.",
        is_active=False,
    )
    greenleaf_agent.system_prompt = build_draft_system_prompt(
        tenant=greenleaf,
        name=greenleaf_agent.name,
        purpose=greenleaf_agent.purpose,
        language=greenleaf_agent.language,
        tone=greenleaf_agent.tone,
        allowed_topics=greenleaf_agent.allowed_topics,
        restricted_topics=greenleaf_agent.restricted_topics,
        handoff_rules=greenleaf_agent.handoff_rules,
    )

    db.add_all([abc_agent, greenleaf_agent])
    db.commit()
