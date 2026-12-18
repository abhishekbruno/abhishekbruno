import {writeFileSync} from 'node:fs';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {StellarRemnant} from '../creative/cosmogenesis/finale/stellar-remnant.mjs';

const assets=[
  ['../creative/cosmogenesis/stellar-polar-jets.svg',true,true],
  ['../creative/cosmogenesis/stellar-polar-jets-still.svg',false,true],
  ['../docs/cosmogenesis/stellar-polar-jets-still.svg',false,false],
];
for(const [target,animated,cover] of assets){
  const svg=renderToStaticMarkup(React.createElement(StellarRemnant,{animated,cover,prefix:'stellar'}));
  writeFileSync(new URL(target,import.meta.url),svg+'\n');
}
