# Hacks de Goran AI

Agentes y skills de Claude Code que usamos en Goran AI, listos para descargar.

Aquí no van tokens, contraseñas, IDs ni datos de clientes: cada agente descubre la cuenta de quien lo usa y guarda
sus datos solo en su máquina.

## Técnico de HighLevel para agentes de seguros

`ghl-tecnico-seguros` + la skill `ghl-seguros`: el técnico de la cuenta de HighLevel (GoHighLevel) de cualquier
agente de seguros en México, en cualquier dominio o marca blanca. Arma y cambia automatizaciones, pipeline,
calendario, formularios, bot de IA y Knowledge Base, Instagram y WhatsApp, correos y equipo; explica y conecta
Private Integrations y el MCP de HighLevel; audita la cuenta. Trabaja por MCP/API y por el navegador (Chrome o Edge
con la extensión Claude in Chrome).

Instalación (pégalo en tu Claude Code o córrelo en la terminal):

```bash
tmp=$(mktemp -d) && git clone --depth 1 https://github.com/goranaimx/hacks.git "$tmp/hacks" \
  && mkdir -p ~/.claude/agents ~/.claude/skills \
  && cp "$tmp/hacks/agentes/ghl-tecnico-seguros.md" ~/.claude/agents/ \
  && rm -rf ~/.claude/skills/ghl-seguros && cp -R "$tmp/hacks/skills/ghl-seguros" ~/.claude/skills/ \
  && rm -rf "$tmp" && echo "Listo: reinicia Claude Code"
```

Después reinicia Claude Code y pídele, por ejemplo: «revisa cómo está mi cuenta de HighLevel».

| Ruta | Qué es |
|---|---|
| [`agentes/ghl-tecnico-seguros.md`](agentes/ghl-tecnico-seguros.md) | El agente: reglas, primera vez, cómo elige entre API y navegador |
| [`skills/ghl-seguros/`](skills/ghl-seguros/SKILL.md) | El conocimiento: 17 referencias, textos listos para pegar, plantillas de MCP y un cliente de API |
