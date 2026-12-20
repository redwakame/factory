import {mount} from '../../nightfall-expeditions/portal.js'
import {render} from './play.js'

export const meta={
  "volume": 4,
  "edition": "IV",
  "name": [
    "昨日的王庫",
    "Yesterday’s Treasury"
  ],
  "art": "archive.webp",
  "story": [
    "天亮就要交帳，王庫還有六筆舊帳沒結。翻開守庫人的簿子，接手他昨夜的差事。",
    "Six transactions are still open. The keeper left you the ledger. You have until dawn to balance the books."
  ]
}
mount(meta,render)
