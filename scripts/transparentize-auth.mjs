import { readFileSync, writeFileSync } from 'node:fs'
import { PNG } from 'pngjs'

const input = 'public/connexion.png'
const output = 'public/connexion-transparent.png'

const png = PNG.sync.read(readFileSync(input))
for (let index = 0; index < png.data.length; index += 4) {
  const red = png.data[index] ?? 0
  const green = png.data[index + 1] ?? 0
  const blue = png.data[index + 2] ?? 0
  const luminance = (red + green + blue) / 3
  png.data[index] = 0
  png.data[index + 1] = 0
  png.data[index + 2] = 0
  png.data[index + 3] = Math.max(0, Math.min(255, 255 - luminance))
}
writeFileSync(output, PNG.sync.write(png))
console.log(`${input} -> ${output}`)
