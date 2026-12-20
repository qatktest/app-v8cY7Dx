ひとこと日記（第1段階）

■ 起動のしかた（Windows）
  このフォルダでPowerShellを開き、次を実行（Pythonが必要）
    py -m http.server 8000 --bind 127.0.0.1
  ブラウザで http://localhost:8000 を開く（終了は Ctrl+C）
  ※ index.html のダブルクリックでは動きません（構成を分割したため）。

■ フォルダ構成
  index.html            画面のひな形
  css/base.css          色・ボタン・入力欄など土台
  css/components.css    投稿カード、チップ、通知など部品ごとの見た目
  js/main.js            起動処理（各機能を呼ぶだけ）
  js/config.js          調整したい数値（写真サイズ、1回の表示件数など）
  js/data/              データ層：db.js(IndexedDB) schema.js(データの形) store.js(読み書きの窓口)
  js/features/          機能ごと：composer(入力) timeline(一覧) filter(絞り込み)
                        backup(JSON) photo(縮小) panels(開閉)
  js/lib/               共通の道具：dom, date, storage, events(機能同士の連絡板)
  js/pwa.js             PWA登録
  sw.js                 オフライン用。ファイルを足したら FILES に追記し、CACHE の数字を上げる
  manifest.webmanifest  ホーム画面に追加するための設定

■ 変更したいときの目安
  項目(気分・天気など)を増やす … data/schema.js → features/composer.js → features/timeline.js
  見た目だけ変える           … css/
  写真サイズ・件数           … js/config.js
  新しい機能(検索など)       … features/ に1ファイル足して main.js に1行

■ 注意
  ・データは「アドレス」と「ブラウザ」ごとに別々。移すときはJSON書き出し→読み込み。
  ・ブラウザの「サイトデータの削除」をすると日記も消えます。
