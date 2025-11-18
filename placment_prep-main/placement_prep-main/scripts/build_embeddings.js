/*
  Build embeddings from data/raw_data.json and write to data/embeddings.json
  Usage: set OPENAI_API_KEY env var, then run:
    node scripts/build_embeddings.js
*/
const fs = require('fs');
const path = require('path');
const { OpenAI } = require('openai');

const DATA_PATH = path.join(__dirname, '..', 'data', 'raw_data.json');
const OUT_PATH = path.join(__dirname, '..', 'data', 'embeddings.json');

const apiKey = process.env.OPENAI_API_KEY;
if (!apiKey) {
  console.error('Please set OPENAI_API_KEY environment variable and rerun.');
  process.exit(1);
}

const client = new OpenAI({ apiKey });

async function build(){
  if (!fs.existsSync(DATA_PATH)){
    console.error('data/raw_data.json not found.');
    process.exit(1);
  }

  const raw = JSON.parse(fs.readFileSync(DATA_PATH, 'utf8'));
  const docs = raw.map((item, idx) => {
    const text = `${item.Title}\n${item.Problem || ''}\nTopics: ${item.Topics || ''}`;
    return { id: idx.toString(), text, meta: { title: item.Title, topics: item.Topics, link: item.Link || '' } };
  });

  const out = [];
  for (let i=0;i<docs.length;i++){
    const d = docs[i];
    try {
      console.log(`Embedding ${i+1}/${docs.length}: ${d.meta.title}`);
      const emb = await client.embeddings.create({ model: 'text-embedding-3-small', input: d.text });
      out.push({ id: d.id, text: d.text, meta: d.meta, embedding: emb.data[0].embedding });
      // modest rate limit throttle
      await new Promise(r => setTimeout(r, 150));
    } catch (e) {
      console.error('Failed embedding for', d.meta.title, e);
    }
  }

  fs.writeFileSync(OUT_PATH, JSON.stringify(out, null, 2), 'utf8');
  console.log('Wrote embeddings to', OUT_PATH);
}

build().catch(err => { console.error(err); process.exit(1); });
