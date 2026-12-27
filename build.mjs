import {build} from 'esbuild'
import {readFileSync as read,writeFileSync} from 'node:fs'
const result=await build({entryPoints:['app.jsx'],bundle:true,minify:true,write:false,target:'es2022'})
const logo='data:image/svg+xml;base64,'+read('mark.svg').toString('base64')
const script=result.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')
writeFileSync('index.html',`<!doctype html><html lang="zh-CN"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; connect-src 'none'; base-uri 'none'; form-action 'none'">
<title>云帆 Work 3.0 · 办公工作台演示</title><link rel="icon" href="${logo}">
<style>${read('theme.css')}\n${read('workspace.css')}\n${read('demo.css')}</style>
<div id="app"></div><noscript>请启用 JavaScript，体验在本地运行的示例工作台。</noscript><script>${script}</script></html>`)
