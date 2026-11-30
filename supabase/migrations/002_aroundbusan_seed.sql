-- AroundBusan 초기 콘텐츠. 리뷰(댓글)는 화면 확인용 예시이며 앱에서 "예시"로 표시됩니다.
insert into public.ab_users (username, display_name, bio, is_demo) values
  ('aroundbusan', 'AroundBusan 에디터', '부산의 역사와 문화유산을 소개합니다.', true),
  ('sample_gull', '예시 갈매기', '화면 확인용 예시 계정', true),
  ('sample_camellia', '예시 동백', '화면 확인용 예시 계정', true),
  ('sample_traveler', 'Sample Traveler', 'Demo account', true);

with data (category, title, title_en, caption, caption_en, location, location_en, image_title, imgs, days) as (values
('heritage', '범어사', 'Beomeosa Temple',
 E'금정산 자락의 범어사는 신라 문무왕 18년(678년) 의상대사가 창건했다고 전해지는 천년 고찰입니다. 해인사, 통도사와 함께 영남의 대표 사찰로 꼽힙니다.\n\n임진왜란 때 불에 탔다가 17세기 초에 다시 세워졌습니다. 돌기둥 위에 지붕을 올린 조계문과 대웅전의 정교한 조각을 놓치지 마세요.',
 E'Resting on the slopes of Mt. Geumjeong, Beomeosa is said to have been founded in 678 by the monk Uisang during the Silla Kingdom. It is regarded as one of the great temples of the Yeongnam region, alongside Haeinsa and Tongdosa.\n\nBurned during the Japanese invasion of 1592, it was rebuilt in the early 17th century. Look for the Jogyemun gate on its stone pillars and the fine carvings of the main hall.',
 '부산 금정구 범어사로 250', '250 Beomeosa-ro, Geumjeong-gu, Busan', '범어사 불이문과 소나무', array['images/beomeosa-1.jpg','images/beomeosa-2.jpg'], 1),
('course', '피란수도 원도심 역사 코스', 'Wartime Capital Old Downtown Course',
 E'한국전쟁 시기 임시수도였던 부산의 흔적을 걷는 반나절 코스입니다.\n\n1. 임시수도기념관\n2. 보수동 책방골목\n3. 국제시장\n4. 40계단\n5. 영도대교\n\n피란민의 삶이 남아 있는 골목을 천천히 걸어 보세요.',
 E'A half-day walk tracing Busan as the temporary capital during the Korean War.\n\n1. Provisional Capital Memorial Hall\n2. Bosu-dong Book Street\n3. Gukje Market\n4. 40-Step Stairway\n5. Yeongdo Bridge\n\nTake your time in the alleys where the stories of war refugees remain.',
 '부산 서구·중구 일대', 'Seo-gu and Jung-gu, Busan', '보수동 책방골목', array['images/bosu-1.jpg','images/gukje-1.jpg','images/provisional-1.jpg','images/yeongdo-1.jpg'], 2),
('heritage', '동래읍성', 'Dongnae Eupseong Fortress',
 E'동래읍성은 조선시대 부산 지역의 중심이던 동래를 지키던 성입니다. 1592년 임진왜란 때 동래부사 송상현은 "싸워서 죽기는 쉬우나 길을 빌려주기는 어렵다"는 말을 남기고 끝까지 맞섰습니다.\n\n지금의 성곽은 1731년 크게 다시 쌓은 것을 바탕으로 합니다. 북문과 북장대를 잇는 길은 산책하기 좋습니다.',
 E'Dongnae Eupseong protected Dongnae, the administrative center of the Busan area during the Joseon Dynasty. In 1592, magistrate Song Sang-hyeon refused to yield, famously replying that "it is easy to fight and die, but hard to lend you the road."\n\nThe walls seen today are based on the large reconstruction of 1731. The path between the North Gate and the northern command post makes a pleasant walk.',
 '부산 동래구 명륜동 일대', 'Myeongnyun-dong, Dongnae-gu, Busan', '동래읍성 북문', array['images/dongnae-1.jpg','images/dongnae-2.jpg'], 3),
('course', '영도 바다 절벽 코스', 'Yeongdo Island Coastal Course',
 E'다리를 건너 영도의 바다를 만나는 코스입니다.\n\n1. 영도대교\n2. 흰여울문화마을\n3. 태종대\n\n흰여울마을의 절벽 골목에서 바다를 내려다보고, 태종대에서 기암절벽으로 마무리하세요.',
 E'Cross the bridge and meet the sea of Yeongdo.\n\n1. Yeongdo Bridge\n2. Huinnyeoul Culture Village\n3. Taejongdae\n\nLook out over the ocean from the cliffside lanes of Huinnyeoul, then finish with the rocky cliffs of Taejongdae.',
 '부산 영도구 일대', 'Yeongdo-gu, Busan', '태종대 절벽', array['images/taejongdae-1.jpg','images/huinnyeoul-1.jpg','images/yeongdo-1.jpg'], 4),
('heritage', '임시수도기념관', 'Provisional Capital Memorial Hall',
 E'1920년대에 경상남도지사 관사로 지어진 건물로, 한국전쟁 시기 부산이 임시수도였을 때 대통령 관저로 쓰였습니다.\n\n당시의 생활 공간과 전시를 통해 피란수도 부산의 모습을 만날 수 있습니다.',
 E'Built in the 1920s as the residence of the governor of South Gyeongsang Province, this house served as the presidential residence while Busan was the temporary capital during the Korean War.\n\nIts preserved rooms and exhibits show life in the wartime capital.',
 '부산 서구 임시수도기념로 45', '45 Imsisudoginyeom-ro, Seo-gu, Busan', '임시수도기념관 외관', array['images/provisional-1.jpg','images/provisional-2.jpg'], 5),
('course', '동해안 바다 따라 해운대–용궁사 코스', 'Haeundae to Yonggungsa Seaside Course',
 E'부산의 대표 바다를 따라가는 코스입니다.\n\n1. 해운대해수욕장\n2. 청사포\n3. 해동용궁사\n\n백사장 산책으로 시작해 바닷가 사찰에서 마무리합니다.',
 E'Follow Busan''s best-known shoreline.\n\n1. Haeundae Beach\n2. Cheongsapo Harbor\n3. Haedong Yonggungsa Temple\n\nStart with a stroll on the sand and end at a temple by the sea.',
 '부산 해운대구·기장군', 'Haeundae-gu and Gijang-gun, Busan', '해운대해수욕장', array['images/haeundae-1.jpg','images/yonggungsa-1.jpg'], 6),
('heritage', '재한유엔기념공원', 'UN Memorial Cemetery in Korea',
 E'1951년에 조성된 이곳은 한국전쟁에서 희생된 유엔군 장병이 잠든 곳으로, 세계에서 유일한 유엔군 묘지로 알려져 있습니다.\n\n추모의 공간이므로 조용히 관람해 주세요.',
 E'Established in 1951, this is the resting place of United Nations soldiers who died in the Korean War, and is known as the only UN cemetery in the world.\n\nPlease visit quietly and respectfully.',
 '부산 남구 유엔평화로 93', '93 UN Pyeonghwa-ro, Nam-gu, Busan', '유엔기념공원 전경', array['images/uncemetery-1.jpg','images/uncemetery-2.jpg'], 7),
('course', '감천문화마을 골목 코스', 'Gamcheon Culture Village Alley Course',
 E'1950년대 피란민 등이 산비탈에 모여 살며 만들어진 마을입니다. 2009년부터 마을미술 프로젝트가 이어지며 알록달록한 문화마을이 되었습니다.\n\n마을 입구에서 지도를 챙기고 골목의 작품을 찾아보세요. 주민이 사는 곳이니 조용히 다녀주세요.',
 E'This hillside village took shape in the 1950s as war refugees and others settled here. Art projects starting in 2009 turned it into a colorful culture village.\n\nPick up a map at the entrance and hunt for artworks in the alleys. People live here, so please keep your voice down.',
 '부산 사하구 감내2로 203', '203 Gamnae 2-ro, Saha-gu, Busan', '노을 지는 감천문화마을', array['images/gamcheon-1.jpg','images/gamcheon-2.jpg'], 8),
('heritage', '금정산성', 'Geumjeongsanseong Fortress',
 E'금정산 능선을 따라 이어지는 금정산성은 국내에서 규모가 가장 큰 산성으로 꼽힙니다. 지금의 성은 1703년(숙종 29년)에 쌓은 것에서 비롯되었습니다.\n\n동문·서문·남문·북문을 잇는 능선길에서 부산 시내와 낙동강을 내려다볼 수 있습니다.',
 E'Running along the ridges of Mt. Geumjeong, this is counted as the largest mountain fortress in Korea. The present fortress dates from construction in 1703.\n\nThe ridge trails linking its four gates offer views over the city and the Nakdong River.',
 '부산 금정구 금성동 일대', 'Geumseong-dong, Geumjeong-gu, Busan', '금정산성 성곽', array['images/geumjeong-1.jpg'], 9),
('course', '금정산 사찰·산성 트레킹 코스', 'Mt. Geumjeong Temple and Fortress Trek',
 E'역사와 산행을 함께 즐기는 코스입니다.\n\n1. 범어사\n2. 금정산성 북문\n3. 고당봉\n\n산길이 이어지므로 편한 신발과 물을 준비하세요.',
 E'History and hiking in one route.\n\n1. Beomeosa Temple\n2. North Gate of Geumjeongsanseong\n3. Godangbong Peak\n\nWear comfortable shoes and bring water.',
 '부산 금정구 금정산 일대', 'Mt. Geumjeong, Geumjeong-gu, Busan', '금정산 능선의 성곽', array['images/geumjeong-1.jpg','images/beomeosa-2.jpg'], 10),
('heritage', '영도대교', 'Yeongdo Bridge',
 E'1934년에 개통한 영도대교는 부산 최초의 연륙교이자 다리 일부를 들어 올리는 도개교입니다. 한국전쟁 때는 헤어진 가족을 찾는 피란민들의 만남의 장소였습니다.\n\n2013년 도개 기능을 되살려 다시 개통했습니다. 들어 올리는 시간은 방문 전에 확인하세요.',
 E'Opened in 1934, Yeongdo Bridge was the first bridge linking Yeongdo to the mainland, with a section that lifts. During the Korean War it was a meeting place for refugees searching for lost family.\n\nIt reopened in 2013 with the lifting function restored. Check the lifting schedule before you visit.',
 '부산 중구–영도구', 'Between Jung-gu and Yeongdo-gu, Busan', '영도대교 전경', array['images/yeongdo-1.jpg'], 11),
('course', '동래 역사 산책 코스', 'Dongnae History Walk',
 E'조선시대 부산의 중심이었던 동래를 걷는 코스입니다.\n\n1. 동래읍성\n2. 복천박물관\n3. 충렬사\n4. 동래온천 거리\n\n고대 가야의 유물부터 임진왜란의 기억까지 만날 수 있습니다.',
 E'Walk through Dongnae, the heart of the Busan area in the Joseon era.\n\n1. Dongnae Eupseong\n2. Bokcheon Museum\n3. Chungnyeolsa Shrine\n4. Dongnae Hot Spring Street\n\nFrom ancient Gaya relics to memories of the 1592 invasion.',
 '부산 동래구 일대', 'Dongnae-gu, Busan', '동래읍성 북장대', array['images/dongnae-2.jpg','images/dongnae-1.jpg'], 12),
('heritage', '해동용궁사', 'Haedong Yonggungsa Temple',
 E'바다와 맞닿은 절벽에 자리한 사찰입니다. 고려 우왕 때인 1376년 나옹화상이 창건했다고 전해집니다.\n\n파도 소리와 함께하는 해돋이 풍경이 특히 유명합니다.',
 E'A temple set on rocks right by the sea, said to have been founded in 1376 by the monk Naong during the Goryeo Dynasty.\n\nIt is especially famous for sunrise views accompanied by the sound of waves.',
 '부산 기장군 기장읍 용궁길 86', '86 Yonggung-gil, Gijang-eup, Gijang-gun, Busan', '바다에서 본 해동용궁사', array['images/yonggungsa-1.jpg','images/yonggungsa-2.jpg'], 13)
)
insert into public.ab_posts
  (user_id, category, title, title_en, caption, caption_en, location, location_en, image_title, image_url, image_urls, created_at)
select (select id from public.ab_users where username = 'aroundbusan'),
       category, title, title_en, caption, caption_en, location, location_en, image_title, imgs[1], imgs, now() - make_interval(days => days)
  from data;

insert into public.ab_comments (post_id, user_id, content, created_at)
select p.id, u.id, v.content, now() - make_interval(hours => v.hours)
  from (values
    ('범어사', 'sample_camellia', '아침 일찍 가니 조용해서 산책하기 좋았어요. (예시 리뷰)', 5),
    ('감천문화마을 골목 코스', 'sample_gull', '골목마다 작품 찾는 재미가 있었어요. (예시 리뷰)', 12),
    ('피란수도 원도심 역사 코스', 'sample_gull', '책방골목에서 시간 가는 줄 몰랐어요. (예시 리뷰)', 20),
    ('해동용궁사', 'sample_traveler', 'The ocean view was amazing. (Sample review)', 30)
  ) as v(title, username, content, hours)
  join public.ab_posts p on p.title = v.title
  join public.ab_users u on u.username = v.username;
