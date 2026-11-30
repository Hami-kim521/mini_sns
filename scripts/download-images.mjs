// 선택한 위키미디어 공용 사진을 public/images 에 내려받고 출처(credits)를 기록합니다.
import { writeFile } from 'node:fs/promises'

const UA = { 'User-Agent': 'AroundBusanImageFetcher/1.0' }
const files = {
  'beomeosa-1': 'Burimun gate and pine under blue sky at Beomeosa temple in Busan, South Korea.jpg',
  'beomeosa-2': 'Beomeosa Temple 20200522 002.jpg',
  'yonggungsa-1': 'Haedong Yonggungsa Temple, Busan, South Korea.jpg',
  'yonggungsa-2': 'Haedong Yonggungsa Temple view on sea.JPG',
  'gamcheon-1': 'Colorful houses in Gamcheon Culture Village at sunset in Busan South Korea.jpg',
  'gamcheon-2': 'Gamcheon Culture Village.jpg',
  'geumjeong-1': 'Geumjeongsanseong.jpg',
  'dongnae-1': 'Bukmun of Dongnae eupseong in 2018.jpg',
  'dongnae-2': 'Bukjangdae of Dongnae eupseong in 2018.jpg',
  'dongnae-festival': 'The Dongnae-eupseong History Festival.jpg',
  'uncemetery-1': 'United Nations Memorial Cemetery 03.jpg',
  'uncemetery-2': 'United Nations Memorial Cemetery 07.jpg',
  'provisional-1': 'Provisional Capital Memorial Hall 11-10469.jpg',
  'provisional-2': 'Provisional Capital Memorial Hall 11-10516.jpg',
  'taejongdae-1': 'Cliffs of Taejongdae 1.jpg',
  'huinnyeoul-1': '흰여울마을.jpg',
  'bosu-1': 'Bosu-dong Bookstore Alley 20200523 002.jpg',
  'gukje-1': 'Gukje Market Busan South Korea 01.jpg',
  'fireworks-1': '2008 Busan Firework Festival-Panorama.jpg',
  'haeundae-1': 'Haeundae Beach in Busan.jpg',
  'yeongdo-1': 'Yeongdodaegyo(Yeongdo Bridge).jpg',
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const strip = (s = '') => s.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim()
const credits = {}

const api = new URL("https://commons.wikimedia.org/w/api.php")
api.search = new URLSearchParams({
  action: "query", format: "json", titles: Object.values(files).map((n) => "File:" + n).join("|"),
  prop: "imageinfo", iiprop: "url|extmetadata", iiurlwidth: "960",
})
let apiRes
for (let i = 0; i < 6; i++) {
  apiRes = await fetch(api, { headers: UA })
  if (apiRes.ok) break
  await sleep(20000)
}
const data = await apiRes.json()
const norm = Object.fromEntries((data.query.normalized ?? []).map((n) => [n.from, n.to]))
const byTitle = Object.fromEntries(Object.values(data.query.pages).map((p) => [p.title, p.imageinfo?.[0]]))

for (const [key, name] of Object.entries(files)) {
  const info = byTitle[norm["File:" + name] ?? "File:" + name]
  if (!info) { console.log("MISSING", key); continue }
  let res
  for (let i = 0; i < 4; i++) {
    res = await fetch(info.thumburl, { headers: UA })
    if (res.ok) break
    await sleep(5000 * (i + 1))
  }
  if (!res.ok) { console.log('FAIL', key, res.status); continue }
  const buf = Buffer.from(await res.arrayBuffer())
  await writeFile(`public/images/${key}.jpg`, buf)
  const m = info.extmetadata
  credits[`${key}.jpg`] = {
    title: name,
    author: strip(m.Artist?.value) || strip(m.Attribution?.value),
    attribution: strip(m.Attribution?.value),
    license: m.LicenseShortName?.value,
    source: info.descriptionurl,
  }
  console.log('OK', key, Math.round(buf.length / 1024), 'KB')
  await sleep(1500)
}
await writeFile('src/lib/credits.json', JSON.stringify(credits, null, 2))
