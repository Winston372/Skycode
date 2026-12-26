'use strict';
importScripts('python.js','model.js','simulation.js');
self.onmessage=({data})=>{
 const {boards,code,pilot}=data;
 self.postMessage(boards.map(board=>simulateFlight(runPython,inference,board,code,pilot)));
};
