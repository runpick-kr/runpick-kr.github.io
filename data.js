// 서울시청에서 잰 직선거리(WGS84). 이름은 실제 행정구역 이름.
window.RP = {
  demo:[150,1300,2900,5200], // 첫 장면에서 돌아가는 예시 km
  start: { lon: 126.9780, lat: 37.5665 },
  places: [
    { id:'wolmido',  lon:126.5985, lat:37.4752, km:35.0, name:'월미도',        addr:'인천 중구 북성동' },
    { id:'gangchon', lon:127.6290, lat:37.8160, km:63.7, name:'강촌',          addr:'강원 춘천시 남산면 강촌리' },
    { id:'daegwallyeong', lon:128.7180, lat:37.6770, km:154.1, name:'대관령',   addr:'강원 평창군 대관령면 횡계리' },
    { id:'homigot',  lon:129.5670, lat:36.0766, km:284.0, name:'호미곶',        addr:'경북 포항시 호미곶면 대보리' },
    { id:'haeundae', lon:129.1604, lat:35.1587, km:331.3, name:'해운대',        addr:'부산 해운대구 우동' },
    { id:'ttangkkeut', lon:126.5290, lat:34.2985, km:364.9, name:'땅끝마을',    addr:'전남 해남군 송지면 송호리' },
    { id:'dokdo',    lon:131.8670, lat:37.2410, km:434.3, name:'독도',          addr:'경북 울릉군 울릉읍 독도리', cam:{lon:131.867,lat:37.241,dist:5,tilt:52,head:-20} },
    { id:'marado',   lon:126.2690, lat:33.1170, km:497.8, name:'마라도',        addr:'제주 서귀포시 대정읍 가파리', cam:{lon:126.269,lat:33.128,dist:9,tilt:60,head:4} },
    { id:'fukuoka',  lon:130.4017, lat:33.5902, km:539.3, name:'후쿠오카',      addr:'일본 규슈' },
    { id:'hiroshima',lon:132.4553, lat:34.3853, km:607.0, name:'히로시마',      addr:'일본 주고쿠' },
    { id:'okayama',  lon:133.9350, lat:34.6618, km:704.2, name:'오카야마',      addr:'일본 주고쿠' },
    { id:'kobe',     lon:135.1047, lat:34.6442, km:800.0, name:'고베',          addr:'일본 효고현 고베시 스마구', cam:{lon:135.070,lat:34.640,dist:19,tilt:64,head:42} },
    { id:'nagoya',   lon:136.8997, lat:35.1856, km:928.1, name:'나고야',        addr:'일본 아이치현' },
    { id:'fuji',     lon:138.7274, lat:35.3606, km:1080.4, name:'후지산',        addr:'일본 시즈오카·야마나시현', cam:{lon:138.7274,lat:35.3606,dist:27,tilt:62,head:-20} },
    { id:'tokyo',    lon:139.7671, lat:35.6812, km:1162.0, name:'도쿄',          addr:'일본 도쿄역' },
    { id:'taipei',   lon:121.5645, lat:25.0340, km:1481.3, name:'타이베이',      addr:'대만 타이베이 101' },
    { id:'hongkong', lon:114.1694, lat:22.3000, km:2091.4, name:'홍콩',          addr:'홍콩 침사추이' },
    { id:'manila',   lon:120.9750, lat:14.5900, km:2614.0, name:'마닐라',        addr:'필리핀 마닐라' },
    { id:'danang',   lon:108.2300, lat:16.0650, km:3011.9, name:'다낭',          addr:'베트남 다낭' },
    { id:'bangkok',  lon:100.4930, lat:13.7510, km:3719.6, name:'방콕',          addr:'태국 방콕' },
    { id:'singapore',lon:103.8560, lat:1.2880, km:4663.6,  name:'싱가포르',      addr:'싱가포르 마리나 베이' }
  ],
  // 서울→고베 직선 아래에 실제로 놓인 곳(2018년 읍면동 경계로 확인)
  via: { kobe: [ [100,'원주시 신림면'], [160,'영주시 부석면'], [200,'봉화군 소천면'], [230,'울진군 기성면'], [500,'동해 한가운데'] ] },
  // 동물의 1년 이동 거리. est: 하루 거리 x 365로 추산, 나머지는 365일 위치 추적 합계(Joly 외 2019, Table 2)
  // 달린 거리가 아니라 이동한 거리다. 출처는 읽어보기.md
  grades: [
    { min:0, km:9, id:'sloth', name:'나무늘보', est:1, how:'하루 24m로 추산' },
    { min:76, km:94, id:'tortoise', name:'거북이', est:1, how:'표범무늬육지거북 하루 258m로 추산' },
    { min:120, km:150, id:'panda', name:'판다', est:1, how:'하루 411m로 추산' },
    { min:178, km:210, id:'gorilla', name:'고릴라', est:1, how:'하루 570m로 추산' },
    { min:464, km:580, id:'monkey', name:'원숭이', est:1, how:'붉은털원숭이 하루 1.6km로 추산' },
    { min:711, km:870, id:'cat', name:'고양이', est:1, how:'외출 고양이 하루 2.4km로 추산' },
    { min:1074, km:1325, id:'bear', name:'곰', how:'알래스카 불곰 1년 추적' },
    { min:1492, km:1680, id:'tiger', name:'호랑이', est:1, how:'벵골호랑이 하루 4.6km로 추산' },
    { min:1990, km:2356, id:'zebra', name:'얼룩말', est:2, how:'세렝게티 추적값 보정' },
    { min:2614, km:2900, id:'elephant', name:'코끼리', est:1, how:'둥근귀코끼리 하루 8km로 추산' },
    { min:3113, km:3341, id:'caribou', name:'순록', how:'루돌프가 순록이에요 · 캐나다 1년 추적' },
    { min:4135, km:5116, id:'wolf', name:'늑대', how:'알래스카 늑대 1년 추적' }
  ]
};
