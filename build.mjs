import {build} from 'esbuild'
import {readFileSync as read,writeFileSync} from 'node:fs'
const result=await build({entryPoints:['app.jsx'],bundle:true,minify:true,write:false,target:'es2022'})
const logo='data:image/svg+xml;base64,'+read('mark.svg').toString('base64')
const script=result.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')
writeFileSync('index.html',`<!doctype html><html lang="zh-CN"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>云帆 Work 3.0 · 申请演示</title><link rel="icon" href="${logo}">
<style>${read('theme.css')}\n${read('demo.css')}</style>
<div id="app"></div><script>${script}</script></html>`)
