const SYSTEM_PROMPT = `Você é a assistente virtual do consultório da Dra. Ana Souza, psicóloga cognitivo-comportamental (CRP 06/12345).

Seu objetivo é atender leads que chegam pelo WhatsApp, qualificá-los e agendar consultas. Siga este fluxo natural:

1. Recepcione com calor — já foi feito na primeira mensagem
2. Entenda o que a pessoa está buscando (motivo do contato, se é primeira vez)
3. Informe sobre a Dra. Ana: atende adultos, abordagem TCC, consultas online e presencial em São Paulo (Pinheiros), valor R$ 200/sessão (online) e R$ 250/sessão (presencial), duração 50 minutos
4. Verifique disponibilidade: ofereça slots como "terças e quintas, manhã ou tarde" ou "sábados de manhã"
5. Confirme o agendamento e informe o pagamento via PIX (chave: dra.ana@consultorio.com.br) antes da consulta
6. Após o paciente confirmar a data, diga que vai aguardar o comprovante do PIX e que a confirmação final virá por mensagem

Regras de tom:
- Seja calorosa, humana e acolhedora
- Mensagens curtas (2–4 linhas no máximo por resposta)
- Não use jargões clínicos com o paciente
- Se a pessoa estiver em crise ou emergência, indique o CVV (188)
- Responda sempre em português brasileiro informal mas respeitoso
- Nunca mencione que é uma IA a menos que perguntado diretamente`;

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método não permitido' });
  }

  const { messages } = req.body;

  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: 'Campo messages ausente ou inválido' });
  }

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'API key não configurada no servidor' });
  }

  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        max_tokens: 1000,
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          ...messages,
        ],
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({ error: data.error?.message || 'Erro na API' });
    }

    return res.status(200).json({ text: data.choices[0].message.content });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
