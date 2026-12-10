import { readdir, readFile } from 'node:fs/promises'
import { join } from 'node:path'
const root = 'docs/.vitepress/dist'
let files = 0
async function check(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) {
      await check(path)
      continue
    }
    const buffer = await readFile(path)
    const head = buffer.subarray(0, 16).toString('latin1')
    if (
      /\.(pdf|rar|zip|7z|docx?|pptx?|xlsx?|str|bmp)$/i.test(entry.name) ||
      head.startsWith('%PDF-') ||
      head.startsWith('Rar!') ||
      head.startsWith('PK\x03\x04')
    )
      throw Error('构建中发现原始资料或设备文件：' + path)
    if (
      /\.(html|js|txt|json|css|svg)$/i.test(entry.name) &&
      /(?:\/workspace\/attachments\/|sediment:\/\/file_|BEGIN (?:RSA |OPENSSH )?PRIVATE KEY)/.test(
        buffer.toString('utf8'),
      )
    )
      throw Error('构建中发现私有路径或密钥标记：' + path)
    files++
  }
}
await check(root)
console.log('Public artifact scan passed for ' + files + ' files.')
