import firebaseRulesPlugin from '@firebase/eslint-plugin-security-rules';

export default [
  {
    ignores: ['dist/**/*', 'node_modules/**/*', 'backup_v*/**/*'],
  },
  firebaseRulesPlugin.configs['flat/recommended'],
];
