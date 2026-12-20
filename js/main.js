// 起動処理：各機能を初期化してデータを読み込むだけ
import { toast } from './lib/dom.js';
import * as store from './data/store.js';
import * as composer from './features/composer.js';
import * as filter from './features/filter.js';
import * as timeline from './features/timeline.js';
import * as backup from './features/backup.js';
import * as panels from './features/panels.js';
import { register } from './pwa.js';

// 新しい機能は features/ にファイルを足して、ここに init() を1行足す
composer.init();
filter.init();
timeline.init();
backup.init();
panels.init();

store.load().catch((err) => {
  console.error(err);
  toast('データを開けませんでした。シークレットモードでは使えない場合があります');
});
register();
