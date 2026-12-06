import { IoIosMail } from 'react-icons/io';
import qiita from '../../img/qiita_icon.svg';

// スタイル
import '../../scss/Credit.scss';

const Credit = () => {
  return (
    <footer>
      <div className='contact'>
        <span className='author'>
          Fan-made App Site Design & Code: 2026 SS-520
        </span>
        <address>
          <a
            href='https://qiita.com/SS-520'
            target='_blank'
            rel='noopener noreferrer'
            className='qiitaAddress'
          >
            <img
              src={qiita}
              alt='Qiita'
              className='qiitaIcon'
              width={150}
              height={150}
            />
            <span className='visually-hidden'>
              Qiitaアカウント（新しいタブで開く）
            </span>
          </a>
          <a href='mailto:ss.520.public+pokekurabe@gmail.com'>
            <IoIosMail className='emailIcon' aria-hidden='true' />
            <span className='visually-hidden'>メールで問い合わせる</span>
          </a>
        </address>
      </div>

      <div className='dataRight'>
        <ul>
          <li>
            <small className='msg'>
              ファンによる学習目的の非公式webアプリです。
              <span className='spBreak'>
                任天堂・クリーチャーズ・ゲームフリーク・株式会社ポケモンとは一切関係がありません。
              </span>
              <span className='spBreak'>
                予告なく変更・公開停止する場合があります。
              </span>
            </small>
          </li>
          <li>
            <small className='msg'>
              ポケモン・ポケットモンスターは任天堂・クリーチャーズ・ゲームフリークの登録商標です。
              <span className='spBreak'>
                関連するキャラクター・名称・データ等の権利は各社に帰属します。
              </span>
            </small>
          </li>
          <li>
            <small className='msg'>
              データ元：
              <a
                href='https://github.com/PokeAPI/pokeapi/tree/master/data/v2/csv'
                target='_blank'
                rel='noopener noreferrer'
              >
                PokéAPI
              </a>
            </small>
          </li>
        </ul>
        <details className='pokemonAPI'>
          <summary>PokéAPI の著作権・ライセンス表記</summary>
          <div className='mainText'>
            <p>
              Copyright (c) © 2013–2023 Paul Hallett and PokéAPI contributors
              (https://github.com/PokeAPI/pokeapi#contributing). Pokémon and
              Pokémon character names are trademarks of Nintendo.
            </p>
            <p>All rights reserved.</p>
            <p>
              Redistribution and use in source and binary forms, with or without
              modification, are permitted provided that the following conditions
              are met:
            </p>
            <ul>
              <li>
                * Redistributions of source code must retain the above copyright
                notice, this list of conditions and the following disclaimer.
              </li>
              <li>
                * Redistributions in binary form must reproduce the above
                copyright notice, this list of conditions and the following
                disclaimer in the documentation and/or other materials provided
                with the distribution.
              </li>
              <li>
                * Neither the name of PokéAPI nor the names of its contributors
                may be used to endorse or promote products derived from this
                software without specific prior written permission.
              </li>
            </ul>
            <p>
              THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND
              CONTRIBUTORS "AS IS" AND ANY EXPRESS OR IMPLIED WARRANTIES,
              INCLUDING, BUT NOT LIMITED TO, THE IMPLIED WARRANTIES OF
              MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE
              DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT HOLDER OR CONTRIBUTORS
              BE LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL,
              EXEMPLARY, OR CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT LIMITED
              TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES; LOSS OF USE,
              DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND ON
              ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR
              TORT (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF
              THE USE OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF
              SUCH DAMAGE.
            </p>
          </div>
        </details>
      </div>
    </footer>
  );
};

export default Credit;
