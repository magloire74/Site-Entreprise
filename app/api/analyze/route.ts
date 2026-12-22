import { GoogleGenAI } from '@google/genai';
import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'nodejs';

interface AnalyzeRequestBody {
  description?: unknown;
  pole?: unknown;
}

const SYSTEM_INSTRUCTION = `Tu es l'assistant d'étude technique d'Équerre & Code, un indépendant français spécialisé en modélisation 3D SketchUp et en création de sites web / mini-SaaS pour les artisans du bâtiment. Le fondateur est lui-même agent en maintenance des bâtiments : ton ton est concret, terrain, pragmatique, sans jargon marketing creux.

Réponds uniquement en français. À partir de la description du projet d'un artisan ou maître d'ouvrage, établis une pré-analyse structurée et réaliste :
- recommandation claire du pôle (modélisation 3D SketchUp, outil web / mini-SaaS, ou approche combinée) ;
- estimation réaliste de la fourchette budgétaire HT en euros (adaptée au marché français indépendant) et du délai en jours ouvrés ;
- livrables concrets recommandés (3 à 5 éléments) ;
- points de vigilance terrain à vérifier avant de démarrer (3 éléments : relevés de cotes, réseaux existants, habitudes de saisie sur chantier, mobilité, etc.) ;
- prochaine étape pragmatique.`;

const RESPONSE_SCHEMA = {
  type: 'object',
  properties: {
    poleRecommande: {
      type: 'string',
      description: 'Intitulé court du pôle recommandé.',
    },
    synthese: {
      type: 'string',
      description: 'Diagnostic concis et concret en 2 à 3 phrases.',
    },
    budgetMinHT: {
      type: 'integer',
      description: 'Estimation basse HT en euros.',
    },
    budgetMaxHT: {
      type: 'integer',
      description: 'Estimation haute HT en euros.',
    },
    delaiJoursOuvres: {
      type: 'string',
      description: 'Fourchette de délai indicatif, ex: 8 à 12 jours ouvrés.',
    },
    livrables: {
      type: 'array',
      items: { type: 'string' },
      description: 'Liste de 3 à 5 livrables concrets.',
    },
    pointsVigilance: {
      type: 'array',
      items: { type: 'string' },
      description: 'Liste de 3 points de vigilance terrain.',
    },
    prochaineEtape: {
      type: 'string',
      description: 'Action immédiate recommandée pour avancer.',
    },
  },
  required: [
    'poleRecommande',
    'synthese',
    'budgetMinHT',
    'budgetMaxHT',
    'delaiJoursOuvres',
    'livrables',
    'pointsVigilance',
    'prochaineEtape',
  ],
};

export async function POST(req: NextRequest) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return NextResponse.json(
      {
        error:
          "La clé API Gemini n'est pas configurée sur le serveur. Utilisez l'estimateur interactif immédiat ou transmettez votre besoin via le formulaire de contact.",
      },
      { status: 503 }
    );
  }

  let body: AnalyzeRequestBody;
  try {
    body = (await req.json()) as AnalyzeRequestBody;
  } catch {
    return NextResponse.json(
      { error: 'Requête invalide.' },
      { status: 400 }
    );
  }

  const description =
    typeof body.description === 'string' ? body.description.trim() : '';
  const pole =
    body.pole === 'sketchup' || body.pole === 'web' || body.pole === 'mixte'
      ? body.pole
      : 'mixte';

  if (description.length < 15) {
    return NextResponse.json(
      {
        error:
          'Décrivez votre besoin en au moins 15 caractères (surface, métier, contraintes chantier ou outil souhaité).',
      },
      { status: 400 }
    );
  }

  if (description.length > 2000) {
    return NextResponse.json(
      { error: 'La description ne doit pas dépasser 2 000 caractères.' },
      { status: 400 }
    );
  }

  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });

  const prompt = `Contexte souhaité : ${pole === 'sketchup' ? 'Modélisation 3D SketchUp' : pole === 'web' ? 'Site web ou mini-SaaS métier' : 'À déterminer (3D, web ou combiné)'}.\n\nDescription du besoin :\n${description}`;

  try {
    // Using gemini-helium with high thinking level (free-tier eligible after paid key setup was declined).
    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: prompt,
      system_instruction: SYSTEM_INSTRUCTION,
      generation_config: {
        thinking_level: 'high',
      },
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: RESPONSE_SCHEMA,
      },
      store: false,
    });

    const rawText = interaction.output_text?.trim();
    if (!rawText) {
      return NextResponse.json(
        { error: "Aucune analyse exploitable n'a été retournée. Réessayez avec plus de détails." },
        { status: 502 }
      );
    }

    const analysis = JSON.parse(rawText);

    // Extract thought summary text cleanly if present.
    const reasoningParts: string[] = [];
    for (const step of interaction.steps ?? []) {
      if (step.type === 'thought' && Array.isArray(step.summary)) {
        const textChunk = step.summary
          .filter(
            (block): block is { type: 'text'; text: string } =>
              block.type === 'text' && typeof block.text === 'string'
          )
          .map((block) => block.text.trim())
          .filter(Boolean)
          .join(' ');
        if (textChunk) reasoningParts.push(textChunk);
      }
    }

    return NextResponse.json({
      analysis,
      reasoningSummary: reasoningParts.join('\n\n') || null,
    });
  } catch (err: unknown) {
    const status =
      typeof err === 'object' && err !== null && 'status' in err
        ? Number((err as { status?: number }).status)
        : 500;
    const message =
      err instanceof Error ? err.message : 'Erreur interne du service.';

    if (status === 403 || status === 400 || message.includes('API_KEY_INVALID')) {
      return NextResponse.json(
        {
          error:
            "Accès à l'API Gemini refusé ou clé invalide. Vérifiez le secret GEMINI_API_KEY dans les paramètres.",
        },
        { status: 403 }
      );
    }

    if (status === 429 || message.includes('RESOURCE_EXHAUSTED')) {
      return NextResponse.json(
        {
          error:
            "Limite de requêtes atteinte temporairement. Utilisez l'estimateur instantané ou réessayez dans quelques instants.",
        },
        { status: 429 }
      );
    }

    console.error('Analyze route error:', err);
    return NextResponse.json(
      {
        error:
          "L'analyse n'a pas pu aboutir pour le moment. Vous pouvez utiliser l'estimateur immédiat ci-contre.",
      },
      { status: 500 }
    );
  }
}
