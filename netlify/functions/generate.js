exports.handler = async function(event) {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method Not Allowed' };
  }
  const { type, season, keywords, extra, editRequest, originalText } = JSON.parse(event.body);
  let system, userContent;
  if (editRequest && originalText) {
    system = '아래 블로그 글에서 요청한 부분만 수정해서 전체 글을 다시 작성해주세요. 나머지는 최대한 유지하세요. 마크다운 기호 절대 사용 금지. 일반 텍스트로만 작성하세요.';
    userContent = `기존 글:\n${originalText}\n\n수정 요청: ${editRequest}`;
  } else {
    system = `당신은 카페 납품 디저트 브랜드 말렌카(Marlenka)의 네이버 블로그 콘텐츠 작성 전문가입니다. 제품은 허니케이크(꿀케이크)와 허니너겟만 언급하세요. 타겟은 카페 사장님이고 B2B 회원가입을 유도하세요. 핵심 강점: 상온보관 시 유통기한 2년, 해동시간 불필요(0초 서빙), 로스율 제로, 사업자가격으로 저렴하게 공급받아 높은 수익 창출, 파티시에 불필요, 유럽에서 검증된 브랜드로 맛·위생·브랜딩 모두 해결, 카페 점주 전용 마케팅툴 제공(대형배너·테이블배너·POP), 허니너겟은 커피와 세트 구성으로 가격허들 낮추고 마진 확보 가능, 완제품 그대로 판매 가능. 마크다운 기호(#, ##, **, *, -) 절대 사용 금지. 네이버 블로그에 바로 복붙 가능한 일반 텍스트로 700-1000자 작성. 마무리에 B2B몰 회원가입 유도 문구 포함. 마지막에 해시태그 5개.`;
    userContent = `글유형: ${type}\n시즌: ${season}\n강조포인트: ${(keywords||[]).join(', ')}\n추가요청: ${extra||'없음'}\n\n위 조건으로 네이버 블로그 글을 작성해주세요.`;
  }
  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': process.env.ANTHROPIC_API_KEY,
      'anthropic-version': '2023-06-01'
    },
    body: JSON.stringify({ model: 'claude-sonnet-4-20250514', max_tokens: 1500, system, messages: [{ role: 'user', content: userContent }] })
  });
  const data = await response.json();
  const text = data.content?.map(c => c.text || '').join('') || '생성 실패.';
  return { statusCode: 200, headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify({ text }) };
};
