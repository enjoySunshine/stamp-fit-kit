const Module = require("module")
const path = require("path")

const root = path.resolve(__dirname, "..")
const mapped = {
  "@jscad/modeling": path.join(root, "packages/modeling"),
  "@jscad/array-utils": path.join(root, "packages/utils/array-utils"),
  "@jscad/io-utils": path.join(root, "packages/io/io-utils"),
  saxes: path.join(root, "script/node_modules/saxes")
}
const resolveFilename = Module._resolveFilename
Module._resolveFilename = function (request, parent, isMain, options) {
  if (Object.prototype.hasOwnProperty.call(mapped, request)) {
    return resolveFilename.call(this, mapped[request], parent, isMain, options)
  }
  return resolveFilename.call(this, request, parent, isMain, options)
}

const modeling = require("../packages/modeling")
const deserializerPath = require.resolve("../packages/io/svg-deserializer/src/index.js")

const read = (name, svg) => {
  delete require.cache[deserializerPath]
  const deserializer = require(deserializerPath)
  const loaded = deserializer.deserialize({ output: "geometry", target: "geom2", addMetadata: false }, svg)
  const list = (Array.isArray(loaded) ? loaded : [loaded]).filter(Boolean)
  let area = 0
  let box = [[0, 0, 0], [0, 0, 0]]
  if (list.length) {
    for (const shape of list) area += modeling.measurements.measureArea(shape)
    const boxes = list.map((shape) => modeling.measurements.measureBoundingBox(shape))
    box = [
      [0, 1, 2].map((i) => Math.min(...boxes.map((b) => b[0][i]))),
      [0, 1, 2].map((i) => Math.max(...boxes.map((b) => b[1][i])))
    ]
  }
  console.log(name, area, JSON.stringify(box))
}

read("原块", `<svg><rect x="2" y="1" width="10" height="4"/></svg>`)
read("改宽", `<svg><defs><rect id="m" x="2" y="1" width="10" height="4"/></defs><use xlink:href="#m" x="0" y="0" width="20" height="8"/></svg>`)
read("放大", `<svg><defs><symbol id="m" viewBox="0 0 10 4"><rect x="0" y="0" width="10" height="4"/></symbol></defs><use xlink:href="#m" x="0" y="0" width="20" height="8"/></svg>`)
read("凑窗", `<svg><defs><symbol id="m" viewBox="0 0 10 4"><rect x="0" y="0" width="10" height="4"/></symbol></defs><use xlink:href="#m" x="0" y="0" width="10" height="10"/></svg>`)
read("拉开", `<svg><defs><symbol id="m" viewBox="0 0 10 4" preserveAspectRatio="none"><rect x="0" y="0" width="10" height="4"/></symbol></defs><use xlink:href="#m" x="0" y="0" width="10" height="10"/></svg>`)
read("双份", `<svg><defs><symbol id="m" viewBox="0 0 10 4"><rect x="0" y="0" width="10" height="4"/></symbol></defs><use xlink:href="#m" x="0" y="0" width="20" height="8"/><use xlink:href="#m" x="30" y="0" width="10" height="4"/></svg>`)
