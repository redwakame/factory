import {mount} from '../../nightfall-expeditions/portal.js'
import {render} from './play.js'

export const meta={
  "volume": 3,
  "edition": "III",
  "name": [
    "暮色王城",
    "Twilight Citadel"
  ],
  "art": "wood.webp",
  "story": [
    "紅斗篷女孩在松林外等你。穿過一道道城門，天亮前能把她遺失的東西帶回來嗎？",
    "A girl in a red cloak waits at the edge of the pines. Can you return what she lost before daybreak?"
  ]
}
mount(meta,render)
