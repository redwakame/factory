import {mount} from '../../nightfall-expeditions/portal.js'
import {render} from './play.js'

export const meta={
  "volume": 6,
  "edition": "VI",
  "name": [
    "雨中的畫廊",
    "The Rain Gallery"
  ],
  "art": "harbour.webp",
  "story": [
    "一九三七年，霧港的渡船早已停航。秋季回顧展上，還有最後一幅畫無人認領。",
    "Fog Harbor, 1937. The ferry stopped running years ago. One painting at the autumn retrospective is still unclaimed."
  ]
}
mount(meta,render)
