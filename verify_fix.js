
const fs = require('fs');
const { createClient } = require('@supabase/supabase-js');

const env = fs.readFileSync('.env.local', 'utf8');
const lines = env.split('\n');
const config = {};
lines.forEach(line => {
    const [key, ...rest] = line.split('=');
    if (key) config[key.trim()] = rest.join('=').trim();
});

const supabaseUrl = config.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = config.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function finalVerify() {
    console.log('--- Testing Categories ---');
    const { data: catData, error: catError } = await supabase
        .from('categories')
        .insert([{ name: 'Test Category ' + Date.now() }])
        .select();

    if (catError) {
        console.error('Category Insert error:', catError.message);
    } else {
        console.log('Category Insert success:', catData[0].id);
    }

    console.log('\n--- Testing Cards ---');
    const { data: cardData, error: cardError } = await supabase
        .from('cards')
        .insert([{ question: 'Test Question?', answer: 'Test Answer' }])
        .select();

    if (cardError) {
        console.error('Card Insert error:', cardError.message);
    } else {
        console.log('Card Insert success:', cardData[0].id);
    }
}

finalVerify();
