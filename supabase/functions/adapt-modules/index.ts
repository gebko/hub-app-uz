import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const ALLOWED_MODULES = new Set([
  'dashboard',
  'tasks_habits',
  'pomodoro',
  'flashcards',
  'notes_blog',
  'games',
  'family_hub',
]);

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(JSON.stringify({ error: 'Authorization kerak' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY')!;
    const geminiApiKey = Deno.env.get('GEMINI_API_KEY')!;

    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    });

    const { data: userData, error: userError } = await supabase.auth.getUser();
    if (userError || !userData.user) {
      return new Response(JSON.stringify({ error: 'Foydalanuvchi aniqlanmadi' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const userId = userData.user.id;
    const { rawText } = await req.json();

    if (!rawText || typeof rawText !== 'string') {
      return new Response(JSON.stringify({ error: 'rawText yuborilishi shart' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const prompt = `
Foydalanuvchi qiziqishlari: "${rawText}"

Quyidagi ruxsat etilgan modullardan moslarini tanla:
- dashboard (har doim bo'lsin)
- tasks_habits (reja, o'qish, kundalik tartib)
- pomodoro (fokus, imtihon tayyorgarligi)
- flashcards (til, kimyo, biologiya, formula yodlash)
- notes_blog (maqola, konspekt, yozuvlar)
- games (shaxmat, poyga, mini-o'yinlar)
- family_hub (oila, do'stlar, umumiy ro'yxat)

Faqat JSON qaytarsin:
{"tags":["..."],"summary":"...","modules":["dashboard","..."]}
`.trim();

    const geminiRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${geminiApiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: 'application/json' },
        }),
      }
    );

    if (!geminiRes.ok) {
      const errText = await geminiRes.text();
      throw new Error(`Gemini xatosi: ${errText}`);
    }

    const geminiJson = await geminiRes.json();
    const rawJsonText = geminiJson?.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
    const parsed = JSON.parse(rawJsonText);

    const tags = Array.isArray(parsed.tags) ? parsed.tags.map(String).slice(0, 8) : [];
    const summary = typeof parsed.summary === 'string' ? parsed.summary : '';
    const requestedModules = Array.isArray(parsed.modules) ? parsed.modules : [];

    const modules = Array.from(
      new Set(['dashboard', ...requestedModules.filter((m: string) => ALLOWED_MODULES.has(m))])
    );

    await supabase.from('user_interests').insert({
      user_id: userId,
      raw_text: rawText.trim(),
      tags,
      ai_summary: summary,
    });

    const { error: profileError } = await supabase
      .from('profiles')
      .update({ active_modules: modules, onboarding_done: true })
      .eq('id', userId);

    if (profileError) throw profileError;

    return new Response(JSON.stringify({ tags, summary, modules }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});