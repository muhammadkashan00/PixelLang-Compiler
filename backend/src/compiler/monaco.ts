export const PIXELLANG_LANGUAGE_ID = 'pixellang';

export const definePixelLang = (monaco: any) => {
  monaco.languages.register({ id: PIXELLANG_LANGUAGE_ID });

  monaco.languages.setMonarchTokensProvider(PIXELLANG_LANGUAGE_ID, {
    keywords: [
      'canvas', 'color', 'draw_pixel', 'draw_rect', 'loop', 'times', 'end'
    ],
    tokenizer: {
      root: [
        [/[a-z_$][\w$]*/, {
          cases: {
            '@keywords': 'keyword',
            '@default': 'variable'
          }
        }],
        [/\d+/, 'number'],
        [/[()=,]/, 'delimiter'],
        [/[+\-*/]/, 'operator'],
        [/\/\/.*$/, 'comment'],
        [/\s+/, 'white'],
      ]
    }
  });

  monaco.languages.setLanguageConfiguration(PIXELLANG_LANGUAGE_ID, {
    comments: {
      lineComment: '//'
    },
    autoClosingPairs: [
      { open: '(', close: ')' },
    ],
  });
};
