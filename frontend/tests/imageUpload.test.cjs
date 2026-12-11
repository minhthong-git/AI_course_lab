const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');

function load(file, dependencies, globals = {}) {
  const compiled = ts.transpileModule(fs.readFileSync(path.join(__dirname, '..', file), 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true },
  });
  const module = { exports: {} };
  vm.runInNewContext(compiled.outputText, { module, exports: module.exports, require: dependencies, ...globals });
  return module.exports;
}

const uploadedUrl = 'https://images.example.test/food.jpg';

test('recipe upload sends actual browser file bytes for data and blob URLs', async () => {
  const bytes = new Blob(['image-content'], { type: 'image/png' });
  const blobUrl = URL.createObjectURL(bytes);
  try {
    for (const uri of ['data:image/png;base64,aW1hZ2UtY29udGVudA==', blobUrl]) {
      let calls = 0;
      const api = load('src/services/uploadApi.ts', name => {
        if (name === 'react-native') return { Platform: { OS: 'web' } };
        if (name === './apiClient') return { apiClient: { async post(url, form) {
          calls++;
          assert.equal(url, '/api/upload/image');
          const file = form.get('image');
          assert.ok(file instanceof Blob);
          assert.equal(file.type, 'image/png');
          assert.equal(await file.text(), 'image-content');
          return { data: { data: { url: uploadedUrl } } };
        } } };
        throw Error(name);
      }, { FormData, fetch });
      assert.equal(await api.uploadImageApi(uri), uploadedUrl);
      assert.equal(calls, 1);
    }
  } finally { URL.revokeObjectURL(blobUrl); }
});

test('native recipe uploads keep the native URI descriptor', async () => {
  for (const platform of ['ios', 'android']) {
    const values = [];
    const uri = platform === 'ios' ? 'file:///food.png' : 'content://gallery/food.png';
    const api = load('src/services/uploadApi.ts', name => name === 'react-native'
      ? { Platform: { OS: platform } }
      : { apiClient: { post: async () => ({ data: { data: { url: uploadedUrl } } }) } }, {
      FormData: class { append(...args) { values.push(args); } },
      fetch() { throw Error('Native URIs must not use browser fetch'); },
    });
    assert.equal(await api.uploadImageApi(uri), uploadedUrl);
    assert.equal(values[0][0], 'image');
    assert.equal(values[0][1].uri, uri);
    assert.equal(values[0][1].type, 'image/png');
  }
});

const jsx = (type, props) => ({ type, props });
function nodes(tree) {
  if (!tree || typeof tree !== 'object') return [];
  if (Array.isArray(tree)) return tree.flatMap(nodes);
  return [tree, ...nodes(tree.props?.children)];
}
function text(tree) {
  if (typeof tree === 'string') return tree;
  if (!tree) return '';
  if (Array.isArray(tree)) return tree.map(text).join('');
  return text(tree.props?.children);
}
function hooks() {
  const slots = []; let index = 0; const effects = [];
  return {
    react: {
      useState(initial) { const i = index++; if (!(i in slots)) slots[i] = initial; return [slots[i], value => { slots[i] = typeof value === 'function' ? value(slots[i]) : value; }]; },
      useMemo: fn => fn(), useEffect: fn => { effects.push(fn); },
    },
    render: fn => { index = 0; return fn(); },
    async start() { effects.splice(0).forEach(fn => fn()); for (let i = 0; i < 10; i++) await Promise.resolve(); },
  };
}
const native = {
  Platform: { OS: 'web' }, StyleSheet: { create: value => value }, Alert: { alert() {} },
  ...Object.fromEntries(['ActivityIndicator', 'Image', 'KeyboardAvoidingView', 'Modal', 'ScrollView', 'Text', 'TextInput', 'TouchableOpacity', 'View'].map(name => [name, name])),
};

async function updateFoodHarness(uri, failUpload = false) {
  const h = hooks(); const updates = [], uploads = [];
  const item = { _id: 'food', foodName: 'Apple', categoryId: { _id: 'fruit' }, storageLocationId: { _id: 'fridge' },
    quantity: 1, unit: 'kg', purchaseDate: '2026-11-16', expiryDate: '2026-11-20', imageUrl: uri };
  const Screen = load('src/features/inventory/screens/UpdateFoodScreen.tsx', name => {
    if (name === 'react') return h.react;
    if (name === 'react/jsx-runtime') return { jsx, jsxs: jsx };
    if (name === 'react-native') return native;
    if (name === 'react-native-safe-area-context') return { SafeAreaView: 'SafeAreaView' };
    if (name === '@react-navigation/native') return { useNavigation: () => ({ goBack() {} }), useRoute: () => ({ params: { item } }) };
    if (name === '@expo/vector-icons') return { MaterialIcons: 'Icon' };
    if (name === 'expo-image-picker') return {};
    if (name.endsWith('/colors')) return { COLORS: {} };
    if (name.endsWith('/hooks')) return { useAppDispatch: () => () => {} };
    if (name.endsWith('/inventorySlice')) return { updateFoodItem: value => value };
    if (name.endsWith('/inventoryDisplay')) return { sortFoodCategories: value => value, getFoodSaveAlert: () => null };
    if (name.endsWith('/foodApi')) return {
      getFoodCategoriesApi: async () => [], getStorageLocationsApi: async () => [],
      uploadImageApi: async value => { uploads.push(value); if (failUpload) throw Error('Upload failed'); return { url: uploadedUrl }; },
      updateFoodApi: async (id, data) => { updates.push(data); return { ...item, ...data }; },
    };
    throw Error(name);
  }).default;
  h.render(Screen); await h.start();
  const save = nodes(h.render(Screen)).find(node => node.type === 'TouchableOpacity' && text(node) === 'Lưu thay đổi');
  await save.props.onPress();
  return { updates, uploads };
}

test('food edits persist uploaded URLs for browser and native images, preserving remote URLs', async () => {
  for (const uri of ['blob:https://app.example.test/123', 'data:image/png;base64,aQ==', 'file:///food.jpg', 'content://gallery/food.jpg', uploadedUrl]) {
    const result = await updateFoodHarness(uri);
    assert.equal(result.updates.length, 1);
    assert.equal(result.updates[0].imageUrl, uploadedUrl);
    assert.deepEqual(result.uploads, uri === uploadedUrl ? [] : [uri]);
  }
});

test('failed image upload prevents saving an unusable local URL in a food edit', async () => {
  const result = await updateFoodHarness('blob:https://app.example.test/123', true);
  assert.equal(result.uploads.length, 1);
  assert.equal(result.updates.length, 0);
});

test('recipe image picker uploads browser images and blocks saving until the upload finishes', async () => {
  for (const uri of ['blob:https://app.example.test/123', 'data:image/png;base64,aQ==']) {
    const h = hooks(); const uploads = []; let finishUpload, saves = 0;
    const pendingUpload = new Promise(resolve => { finishUpload = resolve; });
    const constants = load('src/features/planner/constants/plannerConstants.ts', name => { throw Error(name); });
    const props = { recipes: [], recipeForm: constants.createEmptyRecipeForm(), availabilityByRecipeId: {}, saving: false,
      setRecipeForm(value) { props.recipeForm = typeof value === 'function' ? value(props.recipeForm) : value; },
      onSaveRecipe() { saves++; return true; } };
    const Panel = load('src/features/recipes/components/UserRecipePanel.tsx', name => {
      if (name === 'react') return h.react;
      if (name === 'react/jsx-runtime') return { jsx, jsxs: jsx };
      if (name === 'react-native') return native;
      if (name === '@expo/vector-icons') return { Ionicons: 'Icon' };
      if (name === 'expo-image-picker') return { MediaTypeOptions: { Images: 'images' }, requestMediaLibraryPermissionsAsync: async () => ({ granted: true }),
        launchImageLibraryAsync: async () => ({ canceled: false, assets: [{ uri }] }) };
      if (name.endsWith('/uploadApi')) return { uploadImageApi: value => { uploads.push(value); return pendingUpload; } };
      if (name.endsWith('/colors')) return { COLORS: {} };
      if (name.endsWith('/plannerConstants')) return constants;
      if (name.endsWith('.styles')) return { adminDataStyles: {} };
      return { __esModule: true, default: path.basename(name) };
    }).default;
    const render = () => h.render(() => Panel(props));
    const findButton = label => nodes(render()).find(node => node.type === 'AdminActionButton' && node.props.label === label);
    const pick = findButton('Chọn ảnh').props.onPress();
    for (let i = 0; i < 10; i++) await Promise.resolve();
    assert.deepEqual(uploads, [uri]);
    const save = nodes(render()).find(node => node.type === 'AdminActionButton' && node.props.icon === 'content-save-outline');
    assert.equal(save.props.disabled, true);
    await save.props.onPress(); assert.equal(saves, 0);
    finishUpload(uploadedUrl); await pick;
    assert.equal(props.recipeForm.imageUrl, uploadedUrl);
    assert.equal(nodes(render()).find(node => node.props?.icon === 'content-save-outline').props.disabled, false);
  }
});
