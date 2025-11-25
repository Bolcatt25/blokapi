import fetch from 'node-fetch';

export default async function handler(req, res) {
  const { keyword, country, token } = req.query;

  // Validate access token
  if (!token || token !== process.env.ACCESS_TOKEN) {
    return res.status(403).json({ error: 'Unauthorized. Invalid token.' });
  }

  // Prepare DataForSEO request
  const apiUrl = 'https://api.dataforseo.com/v3/keywords_data/google_ads/task_post';
  const body = {
    keywords: [keyword],
    language_name: 'English',
    location_name: country
  };

  const response = await fetch(apiUrl, {
    method: 'POST',
    headers: {
      'Authorization': 'Basic ' + Buffer.from(`${process.env.DFSEO_USER}:${process.env.DFSEO_PASS}`).toString('base64'),
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(body)
  });

  const data = await response.json();

  // Extract relevant fields
  const result = data.tasks?.[0]?.result?.map(r => ({
    keyword: r.keyword,
    volume: r.search_volume,
    cpc: r.cpc,
    difficulty: r.keyword_difficulty
  })) || [];

  res.status(200).json(result);
}
