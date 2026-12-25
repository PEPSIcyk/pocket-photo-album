function svgToDataUrl(svg: string): string {
  const compact = svg.replace(/\s+/g, ' ').trim();
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(compact)}`;
}

export const SAMPLE_IMAGES = {
  cafeCake: svgToDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480">
      <defs>
        <linearGradient id="wall1" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#F6ECD9"/>
          <stop offset="100%" stop-color="#E7D4BA"/>
        </linearGradient>
        <linearGradient id="win1" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#FFFDF5"/>
          <stop offset="65%" stop-color="#EBF3E8"/>
          <stop offset="100%" stop-color="#D7E6D5"/>
        </linearGradient>
        <radialGradient id="sun1" cx="0.72" cy="0.28" r="0.65">
          <stop offset="0%" stop-color="#FFF7D6" stop-opacity="0.68"/>
          <stop offset="100%" stop-color="#FFF7D6" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="table1" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#C9966B"/>
          <stop offset="100%" stop-color="#9B6C47"/>
        </linearGradient>
      </defs>
      <rect width="640" height="480" fill="url(#wall1)"/>
      <!-- Framed cafe art & shelf on left wall -->
      <rect x="44" y="54" width="76" height="96" rx="4" fill="#A67B5B"/>
      <rect x="52" y="62" width="60" height="80" fill="#FAF2E4"/>
      <circle cx="82" cy="96" r="16" fill="#E8A5A7" opacity="0.75"/>
      <path d="M62 126 Q82 108 102 126" fill="#9BB399" opacity="0.8"/>
      <rect x="22" y="182" width="110" height="10" rx="4" fill="#8C6245"/>
      <circle cx="54" cy="168" r="12" fill="#E6D5C3"/>
      <path d="M46 156 Q54 134 62 156" fill="#7D9B76"/>
      <!-- Sunlit wooden paned window on right -->
      <rect x="330" y="18" width="292" height="305" rx="6" fill="#8D6142"/>
      <rect x="344" y="30" width="124" height="132" fill="url(#win1)"/>
      <rect x="480" y="30" width="128" height="132" fill="url(#win1)"/>
      <rect x="344" y="174" width="124" height="135" fill="url(#win1)"/>
      <rect x="480" y="174" width="128" height="135" fill="url(#win1)"/>
      <!-- Soft outdoor foliage & awning -->
      <circle cx="385" cy="96" r="46" fill="#BBD1B4" opacity="0.7"/>
      <circle cx="545" cy="108" r="54" fill="#C7DAC0" opacity="0.65"/>
      <rect x="360" y="210" width="210" height="85" rx="8" fill="#E9DFD3" opacity="0.55"/>
      <!-- Warm cafe chairs -->
      <path d="M132 232 Q132 192 178 192 Q224 192 224 232 L224 345 L132 345 Z" fill="none" stroke="#8C6143" stroke-width="11"/>
      <path d="M420 245 Q420 205 466 205 Q512 205 512 245 L512 345 L420 345 Z" fill="none" stroke="#8C6143" stroke-width="11"/>
      <!-- Left figure (oatmeal sweater) -->
      <path d="M150 365 Q155 248 232 248 Q304 248 310 365 Z" fill="#CBB8A6"/>
      <path d="M192 252 Q232 276 270 252" fill="none" stroke="#B49F8C" stroke-width="5"/>
      <rect x="216" y="214" width="28" height="36" rx="12" fill="#F2CBB8"/>
      <circle cx="236" cy="176" r="45" fill="#F6D5C3"/>
      <path d="M191 174 Q190 122 238 122 Q284 124 282 170 Q268 144 238 150 Q208 154 191 174 Z" fill="#2E2522"/>
      <path d="M242 173 Q252 167 262 173" fill="none" stroke="#4D372E" stroke-width="3.2" stroke-linecap="round"/>
      <path d="M244 194 Q256 203 268 192" fill="none" stroke="#C57B6E" stroke-width="3" stroke-linecap="round"/>
      <circle cx="242" cy="186" r="6" fill="#EE9E9E" opacity="0.45"/>
      <!-- Right figure (cream cardigan) -->
      <path d="M326 365 Q334 252 408 252 Q486 252 494 365 Z" fill="#F7EFE2"/>
      <path d="M366 256 Q408 282 448 256" fill="none" stroke="#E5D7C3" stroke-width="5"/>
      <rect x="394" y="220" width="26" height="34" rx="11" fill="#F4CEBC"/>
      <path d="M356 178 Q352 248 378 265 L446 265 Q462 236 454 176 Z" fill="#3B2D28"/>
      <circle cx="404" cy="180" r="42" fill="#F9DBCA"/>
      <path d="M362 172 Q368 126 408 126 Q448 128 450 176 Q430 148 402 152 Q382 155 362 172 Z" fill="#3B2D28"/>
      <path d="M378 175 Q387 169 396 175" fill="none" stroke="#4D372E" stroke-width="3" stroke-linecap="round"/>
      <path d="M374 196 Q385 205 397 195" fill="none" stroke="#C87D72" stroke-width="3" stroke-linecap="round"/>
      <circle cx="404" cy="188" r="6.5" fill="#F09B9B" opacity="0.45"/>
      <!-- Wooden cafe table -->
      <rect x="0" y="346" width="640" height="134" fill="url(#table1)"/>
      <line x1="0" y1="350" x2="640" y2="350" stroke="#DFB48B" stroke-width="4" opacity="0.6"/>
      <!-- Left latte cup -->
      <ellipse cx="182" cy="414" rx="44" ry="13" fill="#EDE3D5"/>
      <path d="M150 374 L214 374 Q210 412 182 412 Q154 412 150 374 Z" fill="#F7F0E6"/>
      <path d="M212 381 Q228 381 226 394 Q224 404 209 402" fill="none" stroke="#EFE6D8" stroke-width="6"/>
      <ellipse cx="182" cy="374" rx="31" ry="9" fill="#C48F64"/>
      <path d="M175 373 Q182 368 189 373 Q182 380 175 373 Z" fill="#FFF7EE"/>
      <!-- Right latte cup -->
      <ellipse cx="468" cy="414" rx="46" ry="13" fill="#EDE3D5"/>
      <path d="M434 372 L502 372 Q498 412 468 412 Q438 412 434 372 Z" fill="#F7F0E6"/>
      <path d="M435 380 Q418 380 420 393 Q422 403 438 401" fill="none" stroke="#EFE6D8" stroke-width="6"/>
      <ellipse cx="468" cy="372" rx="33" ry="9.5" fill="#C48F64"/>
      <path d="M461 371 Q468 366 475 371 Q468 378 461 371 Z" fill="#FFF7EE"/>
      <!-- Center strawberry shortcake on scalloped plate -->
      <ellipse cx="324" cy="422" rx="68" ry="17" fill="#FFFDF8" stroke="#E0D2C1" stroke-width="2"/>
      <path d="M286 378 L362 378 L362 414 Q324 420 286 414 Z" fill="#F6DFB7"/>
      <rect x="286" y="393" width="76" height="8" fill="#FFFDF7"/>
      <rect x="296" y="394" width="14" height="7" rx="3" fill="#DF5C64"/>
      <rect x="336" y="394" width="14" height="7" rx="3" fill="#DF5C64"/>
      <path d="M284 378 Q324 364 364 378 L362 385 Q324 376 286 385 Z" fill="#FFFDF9"/>
      <!-- Top strawberry -->
      <path d="M312 367 Q324 340 336 367 Q324 375 312 367 Z" fill="#D94552"/>
      <path d="M317 348 L324 353 L331 348 L326 355 L320 355 Z" fill="#5D8C54"/>
      <!-- Hands holding forks -->
      <path d="M258 312 Q284 328 298 345" fill="none" stroke="#B68B6B" stroke-width="3.5" stroke-linecap="round"/>
      <circle cx="256" cy="312" r="12" fill="#F5D0BD"/>
      <path d="M372 325 Q362 342 350 356" fill="none" stroke="#B68B6B" stroke-width="3.5" stroke-linecap="round"/>
      <circle cx="375" cy="322" r="11" fill="#F7D7C5"/>
      <!-- Sunlight wash -->
      <rect width="640" height="480" fill="url(#sun1)"/>
    </svg>
  `),

  windowCafe: svgToDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480">
      <defs>
        <linearGradient id="sky2" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#D9EBEC"/>
          <stop offset="100%" stop-color="#F7EBD6"/>
        </linearGradient>
        <linearGradient id="beam2" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#FFF9DC" stop-opacity="0.72"/>
          <stop offset="100%" stop-color="#FFF9DC" stop-opacity="0.06"/>
        </linearGradient>
      </defs>
      <rect width="640" height="480" fill="#EFE4D2"/>
      <!-- Large window -->
      <rect x="70" y="28" width="500" height="275" rx="8" fill="#8D6547"/>
      <rect x="86" y="42" width="228" height="247" fill="url(#sky2)"/>
      <rect x="326" y="42" width="228" height="247" fill="url(#sky2)"/>
      <!-- Street tree & warm awning outside -->
      <circle cx="170" cy="175" r="78" fill="#9EBA96" opacity="0.8"/>
      <circle cx="245" cy="155" r="56" fill="#B5CEAC" opacity="0.75"/>
      <path d="M326 42 L554 42 L554 110 Q440 132 326 110 Z" fill="#E39CA3" opacity="0.82"/>
      <circle cx="445" cy="215" r="48" fill="#8BA888" opacity="0.55"/>
      <!-- Diagonal sunbeam -->
      <polygon points="86,42 350,42 640,440 180,480" fill="url(#beam2)"/>
      <!-- Wooden sill & table -->
      <rect x="0" y="302" width="640" height="178" fill="#C79972"/>
      <rect x="0" y="302" width="640" height="14" fill="#B18059"/>
      <!-- Potted plant on sill -->
      <path d="M108 265 L154 265 L146 312 L116 312 Z" fill="#D58D78"/>
      <path d="M131 265 Q102 220 92 238 Q112 248 131 265 Z" fill="#6F9467"/>
      <path d="M131 265 Q134 205 148 220 Q144 244 131 265 Z" fill="#84AA7A"/>
      <path d="M131 265 Q168 226 174 246 Q152 256 131 265 Z" fill="#5F8459"/>
      <!-- Open notebook & pen -->
      <polygon points="210,348 398,334 422,438 226,456" fill="#FBF5EA" stroke="#DFD2BE" stroke-width="2"/>
      <line x1="304" y1="341" x2="324" y2="447" stroke="#D5C6B2" stroke-width="2"/>
      <line x1="234" y1="376" x2="292" y2="372" stroke="#D9CBB8" stroke-width="2"/>
      <line x1="238" y1="396" x2="296" y2="392" stroke="#D9CBB8" stroke-width="2"/>
      <line x1="334" y1="368" x2="390" y2="364" stroke="#D9CBB8" stroke-width="2"/>
      <line x1="360" y1="408" x2="438" y2="376" stroke="#5A463B" stroke-width="5" stroke-linecap="round"/>
      <!-- Iced coffee & hot latte -->
      <rect x="454" y="330" width="52" height="74" rx="8" fill="#FFFDF8" fill-opacity="0.7" stroke="#E0D5C5" stroke-width="2"/>
      <rect x="458" y="354" width="44" height="46" rx="4" fill="#A46B47"/>
      <rect x="458" y="348" width="44" height="14" rx="4" fill="#F4ECE1" opacity="0.8"/>
      <line x1="484" y1="304" x2="478" y2="392" stroke="#E39CA3" stroke-width="4" stroke-linecap="round"/>
      <ellipse cx="556" cy="414" rx="42" ry="12" fill="#EDE4D7"/>
      <path d="M526 376 L586 376 Q582 412 556 412 Q530 412 526 376 Z" fill="#FAF4EA"/>
      <ellipse cx="556" cy="376" rx="29" ry="8" fill="#BD8659"/>
    </svg>
  `),

  streetWalk: svgToDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480">
      <defs>
        <linearGradient id="sunset3" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#FCE1C5"/>
          <stop offset="55%" stop-color="#F7C9BE"/>
          <stop offset="100%" stop-color="#EED8CE"/>
        </linearGradient>
      </defs>
      <rect width="640" height="480" fill="url(#sunset3)"/>
      <!-- Sun glow -->
      <circle cx="320" cy="185" r="76" fill="#FFF4D8" opacity="0.8"/>
      <!-- Cozy pastel buildings left & right -->
      <rect x="0" y="96" width="175" height="240" fill="#E9D7C8"/>
      <rect x="40" y="138" width="46" height="62" rx="4" fill="#FFF6DE"/>
      <rect x="104" y="138" width="46" height="62" rx="4" fill="#FFF6DE"/>
      <path d="M0 232 L185 232 L175 262 L0 262 Z" fill="#DF9A9E"/>
      <rect x="455" y="76" width="185" height="260" fill="#DFCFC1"/>
      <rect x="480" y="124" width="50" height="68" rx="4" fill="#FFF5DA"/>
      <rect x="550" y="124" width="50" height="68" rx="4" fill="#FFF5DA"/>
      <!-- Street trees -->
      <circle cx="155" cy="94" r="64" fill="#9BB394"/>
      <circle cx="485" cy="86" r="68" fill="#A9C0A1"/>
      <!-- Perspective cobblestone lane -->
      <polygon points="145,336 495,336 640,480 0,480" fill="#DFD1C3"/>
      <polygon points="220,336 420,336 530,480 110,480" fill="#EAE0D5"/>
      <!-- Couple walking side by side -->
      <!-- Left figure -->
      <ellipse cx="282" cy="436" rx="34" ry="9" fill="#C7B6A8" opacity="0.6"/>
      <path d="M262 355 L270 430 L282 430 L284 362 L292 430 L304 430 L302 355 Z" fill="#6F6560"/>
      <path d="M252 268 Q282 254 312 268 L318 358 L248 358 Z" fill="#D5C1AD"/>
      <circle cx="282" cy="234" r="24" fill="#2E2522"/>
      <!-- Right figure -->
      <ellipse cx="356" cy="436" rx="32" ry="9" fill="#C7B6A8" opacity="0.6"/>
      <path d="M336 355 L344 430 L356 430 L358 362 L366 430 L376 430 L374 355 Z" fill="#9A887B"/>
      <path d="M326 276 Q356 264 386 276 L392 362 L322 362 Z" fill="#FAF1E3"/>
      <circle cx="356" cy="242" r="22" fill="#3B2D28"/>
      <!-- Linked hands & bakery paper bag -->
      <path d="M308 320 Q320 332 332 320" fill="none" stroke="#F1C9B8" stroke-width="7" stroke-linecap="round"/>
      <rect x="380" y="330" width="28" height="36" rx="4" fill="#D8B38C"/>
      <!-- Floating petals -->
      <circle cx="210" cy="180" r="4" fill="#F8D2D6"/>
      <circle cx="248" cy="140" r="3.5" fill="#F8D2D6"/>
      <circle cx="404" cy="165" r="4" fill="#F8D2D6"/>
      <circle cx="430" cy="220" r="3" fill="#F8D2D6"/>
    </svg>
  `),

  seasideSoda: svgToDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480">
      <defs>
        <linearGradient id="sky4" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#B9E1F5"/>
          <stop offset="100%" stop-color="#FDE9D9"/>
        </linearGradient>
        <linearGradient id="sea4" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#76B9D8"/>
          <stop offset="100%" stop-color="#A8D8EA"/>
        </linearGradient>
      </defs>
      <rect width="640" height="230" fill="url(#sky4)"/>
      <!-- Soft clouds -->
      <ellipse cx="148" cy="96" rx="68" ry="22" fill="#FFFDF9" opacity="0.82"/>
      <ellipse cx="480" cy="84" rx="84" ry="24" fill="#FFFDF9" opacity="0.78"/>
      <!-- Ocean & horizon -->
      <rect x="0" y="218" width="640" height="122" fill="url(#sea4)"/>
      <path d="M0 326 Q160 314 320 328 T640 324 L640 356 L0 356 Z" fill="#FFF8EC" opacity="0.7"/>
      <rect x="0" y="336" width="640" height="144" fill="#F3E2C7"/>
      <!-- Wooden boardwalk ledge -->
      <rect x="0" y="368" width="640" height="112" fill="#D5AE84"/>
      <line x1="0" y1="398" x2="640" y2="398" stroke="#BC9064" stroke-width="2"/>
      <!-- Straw sunhat -->
      <ellipse cx="182" cy="392" rx="108" ry="34" fill="#EBD09B" stroke="#D3B174" stroke-width="2"/>
      <path d="M126 382 Q126 322 182 322 Q238 322 238 382 Z" fill="#F2DAAB"/>
      <path d="M128 368 Q182 378 236 368" fill="none" stroke="#DF8E94" stroke-width="9"/>
      <!-- Orange soda bottle with bubbles -->
      <path d="M368 258 L392 258 L404 302 L404 402 Q404 412 380 412 Q356 412 356 402 L356 302 Z" fill="#FCE8D5" fill-opacity="0.82" stroke="#FFFFFF" stroke-width="2.5"/>
      <path d="M360 316 L400 316 L400 400 Q400 408 380 408 Q360 408 360 400 Z" fill="#F59B4C" opacity="0.9"/>
      <circle cx="372" cy="355" r="4" fill="#FFF6DE" opacity="0.8"/>
      <circle cx="386" cy="338" r="3" fill="#FFF6DE" opacity="0.8"/>
      <circle cx="378" cy="380" r="3.5" fill="#FFF6DE" opacity="0.8"/>
      <line x1="382" y1="216" x2="378" y2="365" stroke="#E77B84" stroke-width="6" stroke-linecap="round"/>
      <!-- Cut orange slice & seashell -->
      <circle cx="456" cy="404" r="24" fill="#F59E4D"/>
      <circle cx="456" cy="404" r="19" fill="#FFCE7B"/>
      <path d="M510 412 Q528 384 548 412 Z" fill="#F7DDD8"/>
    </svg>
  `),

  rainyBookstore: svgToDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480">
      <rect width="640" height="480" fill="#5A4A42"/>
      <!-- Bookshelves -->
      <rect x="26" y="34" width="248" height="412" rx="6" fill="#463730"/>
      <rect x="38" y="48" width="224" height="114" fill="#3A2D27"/>
      <rect x="38" y="176" width="224" height="114" fill="#3A2D27"/>
      <!-- Book spines -->
      <rect x="48" y="72" width="24" height="90" rx="2" fill="#D58A8E"/>
      <rect x="74" y="64" width="20" height="98" rx="2" fill="#E6C296"/>
      <rect x="96" y="76" width="26" height="86" rx="2" fill="#8BA492"/>
      <rect x="125" y="68" width="22" height="94" rx="2" fill="#B89B82"/>
      <rect x="150" y="78" width="28" height="84" rx="2" fill="#D8A79D"/>
      <rect x="182" y="66" width="22" height="96" rx="2" fill="#A6B7A9"/>
      <rect x="52" y="196" width="26" height="94" rx="2" fill="#C7A683"/>
      <rect x="82" y="204" width="24" height="86" rx="2" fill="#859B8C"/>
      <rect x="110" y="192" width="28" height="98" rx="2" fill="#DF9C9F"/>
      <rect x="142" y="206" width="22" height="84" rx="2" fill="#E7D4B5"/>
      <!-- Arched rainy window -->
      <path d="M312 180 Q312 42 456 42 Q600 42 600 180 L600 326 L312 326 Z" fill="#8DA3B3"/>
      <path d="M324 182 Q324 56 456 56 Q588 56 588 182 L588 314 L324 314 Z" fill="#9BB2C2"/>
      <!-- Rain streaks -->
      <line x1="370" y1="90" x2="360" y2="122" stroke="#EAF4FA" stroke-width="2.5" stroke-linecap="round" opacity="0.75"/>
      <line x1="425" y1="130" x2="415" y2="168" stroke="#EAF4FA" stroke-width="2.5" stroke-linecap="round" opacity="0.75"/>
      <line x1="490" y1="88" x2="480" y2="124" stroke="#EAF4FA" stroke-width="2.5" stroke-linecap="round" opacity="0.75"/>
      <line x1="540" y1="150" x2="530" y2="190" stroke="#EAF4FA" stroke-width="2.5" stroke-linecap="round" opacity="0.75"/>
      <line x1="395" y1="210" x2="385" y2="250" stroke="#EAF4FA" stroke-width="2.5" stroke-linecap="round" opacity="0.75"/>
      <!-- Warm reading lamp -->
      <circle cx="348" cy="195" r="78" fill="#FFE8A8" opacity="0.28"/>
      <path d="M322 195 L374 195 L362 162 L334 162 Z" fill="#F2C87B"/>
      <line x1="348" y1="195" x2="348" y2="326" stroke="#8C6B4F" stroke-width="6"/>
      <!-- Wooden window bench, stacked books & sleeping ginger cat -->
      <rect x="290" y="326" width="330" height="122" fill="#8B6347"/>
      <rect x="466" y="302" width="106" height="24" rx="4" fill="#E3C7A3"/>
      <rect x="474" y="280" width="90" height="22" rx="4" fill="#D59296"/>
      <!-- Ginger cat -->
      <ellipse cx="518" cy="264" rx="34" ry="20" fill="#E29B63"/>
      <circle cx="492" cy="256" r="15" fill="#E29B63"/>
      <polygon points="480,246 484,230 494,242" fill="#E29B63"/>
      <polygon points="494,242 504,230 506,246" fill="#E29B63"/>
      <!-- Hot tea mug -->
      <rect x="380" y="284" width="40" height="42" rx="6" fill="#FAF2E4"/>
      <path d="M394 274 Q388 260 398 250" fill="none" stroke="#FFF6E8" stroke-width="3" stroke-linecap="round" opacity="0.7"/>
    </svg>
  `),

  summerFireworks: svgToDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480">
      <defs>
        <linearGradient id="night6" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#283048"/>
          <stop offset="65%" stop-color="#454E6E"/>
          <stop offset="100%" stop-color="#7B6B7D"/>
        </linearGradient>
      </defs>
      <rect width="640" height="480" fill="url(#night6)"/>
      <!-- Stars -->
      <circle cx="95" cy="70" r="2.2" fill="#FFF7D6"/>
      <circle cx="170" cy="48" r="1.8" fill="#FFF7D6"/>
      <circle cx="520" cy="66" r="2.4" fill="#FFF7D6"/>
      <circle cx="585" cy="116" r="1.8" fill="#FFF7D6"/>
      <!-- Blooming firework 1 (rose gold) -->
      <circle cx="240" cy="145" r="78" fill="#FFB8C0" opacity="0.16"/>
      <g stroke="#FFD1D8" stroke-width="3" stroke-linecap="round">
        <line x1="240" y1="145" x2="240" y2="75"/>
        <line x1="240" y1="145" x2="240" y2="215"/>
        <line x1="240" y1="145" x2="170" y2="145"/>
        <line x1="240" y1="145" x2="310" y2="145"/>
        <line x1="240" y1="145" x2="190" y2="95"/>
        <line x1="240" y1="145" x2="290" y2="195"/>
        <line x1="240" y1="145" x2="290" y2="95"/>
        <line x1="240" y1="145" x2="190" y2="195"/>
      </g>
      <circle cx="240" cy="145" r="6" fill="#FFF7DE"/>
      <!-- Blooming firework 2 (warm gold) -->
      <circle cx="442" cy="118" r="62" fill="#FFE49E" opacity="0.16"/>
      <g stroke="#FFE5A3" stroke-width="2.6" stroke-linecap="round">
        <line x1="442" y1="118" x2="442" y2="66"/>
        <line x1="442" y1="118" x2="442" y2="170"/>
        <line x1="442" y1="118" x2="390" y2="118"/>
        <line x1="442" y1="118" x2="494" y2="118"/>
        <line x1="442" y1="118" x2="405" y2="82"/>
        <line x1="442" y1="118" x2="478" y2="154"/>
        <line x1="442" y1="118" x2="478" y2="82"/>
        <line x1="442" y1="118" x2="405" y2="154"/>
      </g>
      <!-- River reflection -->
      <rect x="0" y="312" width="640" height="82" fill="#353E59"/>
      <ellipse cx="240" cy="348" rx="46" ry="8" fill="#F7C7CD" opacity="0.45"/>
      <ellipse cx="442" cy="342" rx="34" ry="6" fill="#FCE09B" opacity="0.4"/>
      <!-- Rooftop railing & couple silhouette -->
      <rect x="0" y="388" width="640" height="92" fill="#2A2632"/>
      <path d="M250 388 Q256 320 286 320 Q316 320 322 388 Z" fill="#1E1B24"/>
      <circle cx="286" cy="296" r="21" fill="#1E1B24"/>
      <path d="M326 388 Q332 328 358 328 Q384 328 390 388 Z" fill="#1E1B24"/>
      <circle cx="358" cy="306" r="19" fill="#1E1B24"/>
      <!-- Warm string lights -->
      <path d="M0 44 Q160 88 320 48 T640 54" fill="none" stroke="#6E616D" stroke-width="2"/>
      <circle cx="80" cy="64" r="6" fill="#FFE6A3"/>
      <circle cx="200" cy="70" r="6" fill="#FFE6A3"/>
      <circle cx="490" cy="62" r="6" fill="#FFE6A3"/>
      <circle cx="570" cy="58" r="6" fill="#FFE6A3"/>
    </svg>
  `),

  morningChamomile: svgToDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480">
      <rect width="640" height="480" fill="#F8F1E3"/>
      <!-- Soft morning light -->
      <circle cx="150" cy="110" r="180" fill="#FFFDF5" opacity="0.7"/>
      <!-- Tablecloth -->
      <rect x="0" y="316" width="640" height="164" fill="#EFE4D2"/>
      <!-- Kraft paper bouquet of chamomile daisies -->
      <polygon points="180,148 392,164 334,424 226,424" fill="#D5B289"/>
      <polygon points="196,170 374,182 326,424 236,424" fill="#C49E72"/>
      <!-- Stems & eucalyptus -->
      <line x1="280" y1="220" x2="230" y2="112" stroke="#6C8C62" stroke-width="4"/>
      <line x1="285" y1="220" x2="290" y2="96" stroke="#6C8C62" stroke-width="4"/>
      <line x1="292" y1="220" x2="352" y2="118" stroke="#6C8C62" stroke-width="4"/>
      <ellipse cx="215" cy="148" rx="16" ry="10" transform="rotate(-25 215 148)" fill="#89A882"/>
      <ellipse cx="356" cy="156" rx="16" ry="10" transform="rotate(24 356 156)" fill="#89A882"/>
      <!-- Daisy flowers -->
      <g transform="translate(230 110)">
        <circle cx="0" cy="-16" r="9" fill="#FFFFFF"/>
        <circle cx="15" cy="-5" r="9" fill="#FFFFFF"/>
        <circle cx="10" cy="14" r="9" fill="#FFFFFF"/>
        <circle cx="-10" cy="14" r="9" fill="#FFFFFF"/>
        <circle cx="-15" cy="-5" r="9" fill="#FFFFFF"/>
        <circle cx="0" cy="0" r="10" fill="#F2C75C"/>
      </g>
      <g transform="translate(292 94)">
        <circle cx="0" cy="-18" r="10" fill="#FFFFFF"/>
        <circle cx="17" cy="-6" r="10" fill="#FFFFFF"/>
        <circle cx="11" cy="15" r="10" fill="#FFFFFF"/>
        <circle cx="-11" cy="15" r="10" fill="#FFFFFF"/>
        <circle cx="-17" cy="-6" r="10" fill="#FFFFFF"/>
        <circle cx="0" cy="0" r="11" fill="#F2C75C"/>
      </g>
      <g transform="translate(352 122)">
        <circle cx="0" cy="-16" r="9" fill="#FFFFFF"/>
        <circle cx="15" cy="-5" r="9" fill="#FFFFFF"/>
        <circle cx="10" cy="14" r="9" fill="#FFFFFF"/>
        <circle cx="-10" cy="14" r="9" fill="#FFFFFF"/>
        <circle cx="-15" cy="-5" r="9" fill="#FFFFFF"/>
        <circle cx="0" cy="0" r="10" fill="#F2C75C"/>
      </g>
      <!-- Ribbon bow on bouquet -->
      <path d="M236 330 Q282 342 326 330" fill="none" stroke="#E29DA3" stroke-width="10" stroke-linecap="round"/>
      <!-- Basket with croissants -->
      <path d="M408 326 L568 326 L546 402 L430 402 Z" fill="#C99B6A"/>
      <ellipse cx="470" cy="316" rx="34" ry="18" fill="#E2A45E"/>
      <ellipse cx="514" cy="314" rx="34" ry="18" fill="#D8944C"/>
    </svg>
  `),

  kitchenDinner: svgToDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480">
      <rect width="640" height="480" fill="#E8D8C6"/>
      <!-- Warm pendant lamp -->
      <line x1="320" y1="0" x2="320" y2="80" stroke="#7A6252" stroke-width="4"/>
      <path d="M242 128 Q320 68 398 128 Z" fill="#E0A976"/>
      <circle cx="320" cy="180" r="165" fill="#FFF3CF" opacity="0.45"/>
      <!-- Kitchen counter -->
      <rect x="0" y="300" width="640" height="180" fill="#B68762"/>
      <!-- Ceramic pot of warm soup/pasta -->
      <ellipse cx="236" cy="340" rx="82" ry="22" fill="#E39CA3"/>
      <path d="M154 340 L318 340 L306 404 Q236 420 166 404 Z" fill="#D8888F"/>
      <ellipse cx="236" cy="340" rx="70" ry="15" fill="#F4C77A"/>
      <circle cx="216" cy="338" r="6" fill="#D95E5B"/>
      <circle cx="246" cy="343" r="6" fill="#709464"/>
      <path d="M214 300 Q206 276 220 260" fill="none" stroke="#FFFDF6" stroke-width="4" stroke-linecap="round" opacity="0.65"/>
      <path d="M254 296 Q246 272 260 256" fill="none" stroke="#FFFDF6" stroke-width="4" stroke-linecap="round" opacity="0.65"/>
      <!-- Two clinking cider glasses -->
      <path d="M396 274 L436 274 L428 326 Q416 336 404 326 Z" fill="#F7C299" fill-opacity="0.88"/>
      <line x1="416" y1="331" x2="416" y2="394" stroke="#FAF4EB" stroke-width="4"/>
      <ellipse cx="416" cy="396" rx="20" ry="6" fill="#FAF4EB"/>
      <path d="M466 268 L506 268 L498 320 Q486 330 474 320 Z" fill="#F7C299" fill-opacity="0.88"/>
      <line x1="486" y1="325" x2="486" y2="394" stroke="#FAF4EB" stroke-width="4"/>
      <ellipse cx="486" cy="396" rx="20" ry="6" fill="#FAF4EB"/>
      <!-- Sparkle between glasses -->
      <path d="M450 250 L453 262 L465 265 L453 268 L450 280 L447 268 L435 265 L447 262 Z" fill="#FFF7D4"/>
    </svg>
  `),

  autumnGinkgo: svgToDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480">
      <defs>
        <linearGradient id="sky9" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#D7E6EE"/>
          <stop offset="100%" stop-color="#FBF0D6"/>
        </linearGradient>
      </defs>
      <rect width="640" height="480" fill="url(#sky9)"/>
      <!-- Ginkgo tree trunks -->
      <rect x="92" y="130" width="32" height="230" fill="#8C6D55"/>
      <rect x="510" y="110" width="36" height="250" fill="#8C6D55"/>
      <!-- Golden canopies -->
      <circle cx="110" cy="110" r="105" fill="#F2C85B"/>
      <circle cx="205" cy="95" r="85" fill="#F7D774"/>
      <circle cx="520" cy="98" r="115" fill="#EEBE4C"/>
      <circle cx="420" cy="92" r="88" fill="#F6D56F"/>
      <!-- Golden path -->
      <rect x="0" y="340" width="640" height="140" fill="#E8CA7A"/>
      <rect x="0" y="360" width="640" height="120" fill="#F2D485" opacity="0.6"/>
      <!-- Wooden park bench -->
      <rect x="195" y="294" width="250" height="42" rx="4" fill="#9E6E4A"/>
      <rect x="185" y="344" width="270" height="20" rx="4" fill="#B27F58"/>
      <rect x="210" y="364" width="12" height="36" fill="#6D4B33"/>
      <rect x="418" y="364" width="12" height="36" fill="#6D4B33"/>
      <!-- Cozy knitted scarf & warm coffee cup on bench -->
      <path d="M235 336 Q268 320 298 338 L290 368 L244 366 Z" fill="#D98B8F"/>
      <rect x="358" y="310" width="30" height="36" rx="4" fill="#FAF4EA"/>
      <rect x="355" y="304" width="36" height="8" rx="3" fill="#8B634A"/>
      <!-- Drifting ginkgo fan leaves -->
      <path d="M280 185 Q298 166 312 185 Q296 196 280 185 Z" fill="#F2C44E"/>
      <path d="M350 220 Q368 202 382 220 Q366 232 350 220 Z" fill="#F7D56C"/>
      <path d="M168 250 Q184 234 198 250 Q182 262 168 250 Z" fill="#F2C44E"/>
    </svg>
  `),

  firstSnowCocoa: svgToDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480">
      <rect width="640" height="480" fill="#786357"/>
      <!-- Dusk snowy window -->
      <rect x="64" y="26" width="512" height="290" rx="8" fill="#5D4B41"/>
      <rect x="82" y="42" width="232" height="258" fill="#9BB3C9"/>
      <rect x="326" y="42" width="232" height="258" fill="#9BB3C9"/>
      <!-- Snowy rooftops outside -->
      <polygon points="82,250 180,196 290,250 314,250 314,300 82,300" fill="#EEF4F8"/>
      <polygon points="326,256 450,204 558,256 558,300 326,300" fill="#E6EEF5"/>
      <!-- Falling snowflakes -->
      <circle cx="130" cy="95" r="4" fill="#FFFFFF"/>
      <circle cx="215" cy="140" r="3.5" fill="#FFFFFF"/>
      <circle cx="270" cy="84" r="3" fill="#FFFFFF"/>
      <circle cx="385" cy="112" r="4.5" fill="#FFFFFF"/>
      <circle cx="465" cy="158" r="3.5" fill="#FFFFFF"/>
      <circle cx="515" cy="88" r="3" fill="#FFFFFF"/>
      <circle cx="155" cy="205" r="3.5" fill="#FFFFFF"/>
      <circle cx="420" cy="215" r="3" fill="#FFFFFF"/>
      <!-- Twinkling fairy lights -->
      <path d="M82 58 Q200 94 314 62 Q430 96 558 60" fill="none" stroke="#6E5A4F" stroke-width="2"/>
      <circle cx="145" cy="75" r="6" fill="#FFE6A3"/>
      <circle cx="245" cy="78" r="6" fill="#FFE6A3"/>
      <circle cx="395" cy="76" r="6" fill="#FFE6A3"/>
      <circle cx="505" cy="72" r="6" fill="#FFE6A3"/>
      <!-- Wooden windowsill -->
      <rect x="0" y="316" width="640" height="164" fill="#B78A66"/>
      <!-- Two hot cocoa mugs with marshmallows -->
      <rect x="190" y="330" width="84" height="82" rx="12" fill="#E6A9AD"/>
      <path d="M274 348 Q298 348 298 370 Q298 392 274 392" fill="none" stroke="#E6A9AD" stroke-width="10"/>
      <ellipse cx="232" cy="332" rx="38" ry="10" fill="#7C4D34"/>
      <rect x="210" y="320" width="16" height="12" rx="4" fill="#FFFDF9"/>
      <rect x="232" y="322" width="16" height="12" rx="4" fill="#FFFDF9"/>
      <rect x="356" y="334" width="84" height="78" rx="12" fill="#FAF2E4"/>
      <path d="M440 350 Q464 350 464 372 Q464 392 440 392" fill="none" stroke="#FAF2E4" stroke-width="10"/>
      <ellipse cx="398" cy="336" rx="38" ry="10" fill="#7C4D34"/>
      <rect x="378" y="324" width="16" height="12" rx="4" fill="#FFFDF9"/>
      <rect x="400" y="326" width="16" height="12" rx="4" fill="#FFFDF9"/>
      <!-- Steam curls -->
      <path d="M224 306 Q216 286 230 270" fill="none" stroke="#FFFDF9" stroke-width="3.5" stroke-linecap="round" opacity="0.7"/>
      <path d="M398 308 Q390 288 404 272" fill="none" stroke="#FFFDF9" stroke-width="3.5" stroke-linecap="round" opacity="0.7"/>
    </svg>
  `),
};
