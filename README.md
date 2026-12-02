# Agentes y skills de Goran AI

Subagentes y skills de Claude Code que usamos en Goran AI, listos para descargar.

Aquí no van tokens, contraseñas ni IDs internos: cada agente los lee del workspace de quien lo usa.

## Instalar un agente

```bash
mkdir -p ~/.claude/agents
curl -fsSL https://raw.githubusercontent.com/goranaimx/claude-agentes/main/agentes/<nombre>.md -o ~/.claude/agents/<nombre>.md
```

## Agentes

| Agente | Para qué |
|---|---|
| [`ghl-tecnico-referente`](agentes/ghl-tecnico-referente.md) | Técnico de GoHighLevel para el CRM de los agentes de seguros de Referente 10X: alta de subcuenta, bot, Knowledge Base y link de cobro. Requiere el workspace de Goran AI (`~/goranai`). |
