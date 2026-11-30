import { IMAGE_BUCKET, supabase } from './supabase.js'

// 업로드 전에 긴 변 1600px JPEG 로 줄여 용량을 아끼고, 사진의 위치정보(EXIF)도 제거합니다.
async function resize(file, max = 1600) {
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#fff'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('resize failed'))), 'image/jpeg', 0.85))
}

export async function uploadImage(file, authId) {
  const blob = await resize(file)
  const path = `${authId}/${crypto.randomUUID()}.jpg`
  const { error } = await supabase.storage.from(IMAGE_BUCKET).upload(path, blob, { contentType: 'image/jpeg' })
  if (error) throw error
  return { path, url: supabase.storage.from(IMAGE_BUCKET).getPublicUrl(path).data.publicUrl }
}

export async function removeImages(urls = []) {
  const marker = `/${IMAGE_BUCKET}/`
  const paths = urls.filter((u) => u.includes(marker)).map((u) => u.split(marker)[1])
  if (paths.length) await supabase.storage.from(IMAGE_BUCKET).remove(paths)
}
