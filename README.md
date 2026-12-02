# Agentes y skills de Goran AI

Subagentes y skills de Claude Code que usamos en Goran AI, listos para descargar.

Aquí no van tokens, contraseñas ni IDs internos: cada agente los lee del workspace de quien lo usa.

## Instalar un agente

```bash
mkdir -p ~/.claude/agents
curl -fsSL https://raw.githubusercontent.com/goranaimx/hacks/main/agentes/<nombre>.md -o ~/.claude/agents/<nombre>.md
```

## Agentes

| Agente | Para qué |
|---|---|
| [`ghl-tecnico-seguros`](agentes/ghl-tecnico-seguros.md) | Técnico de GoHighLevel para agentes de seguros con el CRM de Referente 10X: automatizaciones, mensajes, pipeline, calendario y canales, desde Chrome o Edge con la extensión Claude in Chrome. |
