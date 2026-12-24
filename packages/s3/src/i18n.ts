import type { S3Translations } from '@/setting';

export const en: S3Translations = {
	accessKeyId: 'Access key ID',
	accessKeyIdDescription: 'Enter your S3 access key ID.',
	accessKeyIdPlaceholder: 'E.g. AKIAI...',
	bucket: 'Bucket name',
	bucketDescription: 'Enter the name of your S3 bucket.',
	bucketPlaceholder: 'my-bucket',
	endpoint: 'Endpoint URL',
	endpointDescription: 'Enter the S3 endpoint URL',
	endpointPlaceholder: 'E.g. https://s3.us-east-1.amazonaws.com',
	prefix: 'Prefix',
	prefixDescription:
		'Configure the key prefix that your vault will be synced to. "/" stands for the root of the bucket.',
	prefixPlaceholder: 'E.g. my-vault/',
	proxyUrl: 'Proxy URL',
	proxyUrlDescription: 'Route S3 requests through an optional proxy URL.',
	proxyUrlPlaceholder: 'E.g. https://proxy.example.com',
	region: 'Region',
	regionDescription: 'Enter the region of your S3 bucket.',
	regionPlaceholder: 'E.g. us-east-1',
	s3: 'S3',
	secretAccessKey: 'Secret access key',
	secretAccessKeyDescription: 'Enter your S3 secret access key, stored in Obsidian keychain.',
	sessionToken: 'Session token',
	sessionTokenDescription: 'Configure optional AWS session token, stored in Obsidian keychain.',
	urlStyle: 'URL style',
	urlStyleDescription: () =>
		createFragment((frag) => {
			frag.appendText('Select the URL style for your S3 service. Virtual-hosted style: ');
			frag.createEl('code', { text: 'https://bucket.s3.amazonaws.com' });
			frag.appendText('. Path style: ');
			frag.createEl('code', { text: 'https://s3.amazonaws.com/bucket' });
			frag.appendText('. Some S3-compatible services require path style.');
		}),
	urlStylePath: 'Path style',
	urlStyleVirtualHosted: 'Virtual-hosted',
};

export const zh: S3Translations = {
	accessKeyId: 'Access Key ID',
	accessKeyIdDescription: '请输入您的 S3 Access Key ID。',
	accessKeyIdPlaceholder: '例如：AKIAI...',
	bucket: '存储桶',
	bucketDescription: '请输入您的 S3 存储桶名称。',
	bucketPlaceholder: 'my-bucket',
	endpoint: '端点 URL',
	endpointDescription: '请输入 S3 端点 URL',
	endpointPlaceholder: '例如：https://s3.us-east-1.amazonaws.com',
	prefix: '前缀',
	prefixDescription: '配置 Vault 将同步到的键前缀。"/" 代表存储桶根目录。',
	prefixPlaceholder: '例如：my-vault/',
	proxyUrl: '代理 URL',
	proxyUrlDescription: '通过可选的代理 URL 路由 S3 请求。',
	proxyUrlPlaceholder: '例如：https://proxy.example.com',
	region: '区域',
	regionDescription: '请输入您的 S3 存储桶所在的区域。',
	regionPlaceholder: '例如：us-east-1',
	s3: 'S3',
	secretAccessKey: 'Secret Access Key',
	secretAccessKeyDescription:
		'请输入您的 S3 Secret Access Key。它将安全地存储在 Obsidian 密钥环中。',
	sessionToken: 'Session Token',
	sessionTokenDescription: '配置可选的 AWS 临时会话令牌，存储在 Obsidian 密钥环中。',
	urlStyle: 'URL 样式',
	urlStyleDescription: () =>
		createFragment((frag) => {
			frag.appendText('选择适用于您的 S3 服务的 URL 样式。虚拟主机样式：');
			frag.createEl('code', { text: 'https://bucket.s3.amazonaws.com' });
			frag.appendText('。路径样式：');
			frag.createEl('code', { text: 'https://s3.amazonaws.com/bucket' });
			frag.appendText('。某些 S3 兼容的服务要求使用路径样式。');
		}),
	urlStylePath: '路径样式（Path）',
	urlStyleVirtualHosted: '虚拟主机样式（Virtual-hosted）',
};

export const ru: S3Translations = {
	accessKeyId: 'Идентификатор ключа доступа',
	accessKeyIdDescription: 'Введите ваш идентификатор ключа доступа S3.',
	accessKeyIdPlaceholder: 'Например, AKIAI...',
	bucket: 'Имя бакета',
	bucketDescription: 'Введите имя вашего бакета S3.',
	bucketPlaceholder: 'my-bucket',
	endpoint: 'URL-адрес конечной точки',
	endpointDescription: 'Введите URL-адрес конечной точки S3.',
	endpointPlaceholder: 'Например, https://s3.us-east-1.amazonaws.com',
	prefix: 'Префикс',
	prefixDescription:
		'Настройте префикс ключа, с которым будет синхронизироваться ваше хранилище. «/» обозначает корень бакета.',
	prefixPlaceholder: 'Например, my-vault/',
	proxyUrl: 'URL-адрес прокси',
	proxyUrlDescription: 'Маршрутизация запросов S3 через необязательный URL-адрес прокси.',
	proxyUrlPlaceholder: 'Например, https://proxy.example.com',
	region: 'Регион',
	regionDescription: 'Введите регион вашего бакета S3.',
	regionPlaceholder: 'Например, us-east-1',
	s3: 'S3',
	secretAccessKey: 'Секретный ключ доступа',
	secretAccessKeyDescription:
		'Введите ваш секретный ключ доступа S3. Он хранится в связке ключей Obsidian.',
	sessionToken: 'Токен сессии',
	sessionTokenDescription:
		'Настройте необязательный токен сессии AWS. Хранится в связке ключей Obsidian.',
	urlStyle: 'Стиль URL',
	urlStyleDescription: () =>
		createFragment((frag) => {
			frag.appendText(
				'Выберите стиль URL для вашего сервиса S3. Стиль виртуального хостинга: ',
			);
			frag.createEl('code', { text: 'https://bucket.s3.amazonaws.com' });
			frag.appendText('. Путевой стиль: ');
			frag.createEl('code', { text: 'https://s3.amazonaws.com/bucket' });
			frag.appendText(
				'. Некоторые S3-совместимые сервисы требуют использования путевого стиля.',
			);
		}),
	urlStylePath: 'Путевой стиль',
	urlStyleVirtualHosted: 'Стиль виртуального хостинга',
};

export const zhTW: S3Translations = {
	accessKeyId: '存取金鑰 ID',
	accessKeyIdDescription: '輸入您的 S3 存取金鑰 ID。',
	accessKeyIdPlaceholder: '例如 AKIAI...',
	bucket: '儲存桶',
	bucketDescription: '輸入您的 S3 儲存桶名稱。',
	bucketPlaceholder: 'my-bucket',
	endpoint: '端點 URL',
	endpointDescription: '輸入 S3 端點 URL',
	endpointPlaceholder: '例如 https://s3.us-east-1.amazonaws.com',
	prefix: '前綴路徑',
	prefixDescription: '設定儲存庫同步目標的 Key 前綴路徑。「/」代表儲存桶的根目錄。',
	prefixPlaceholder: '例如 my-vault/',
	proxyUrl: '代理伺服器 URL',
	proxyUrlDescription: '透過可選的代理伺服器 URL 轉發 S3 請求。',
	proxyUrlPlaceholder: '例如 https://proxy.example.com',
	region: '區域',
	regionDescription: '輸入您 S3 儲存桶所在的區域。',
	regionPlaceholder: '例如 us-east-1',
	s3: 'S3',
	secretAccessKey: '私密存取金鑰',
	secretAccessKeyDescription: '輸入您的 S3 私密存取金鑰。其將儲存於 Obsidian 金鑰圈中。',
	sessionToken: '工作階段權杖',
	sessionTokenDescription: '設定可選的 AWS 臨時工作階段權杖，儲存於 Obsidian 金鑰圈。',
	urlStyle: 'URL 樣式',
	urlStyleDescription: () =>
		createFragment((frag) => {
			frag.appendText('選擇您 S3 服務的 URL 樣式。虛擬主機樣式：');
			frag.createEl('code', { text: 'https://bucket.s3.amazonaws.com' });
			frag.appendText('。路徑樣式：');
			frag.createEl('code', { text: 'https://s3.amazonaws.com/bucket' });
			frag.appendText('。某些相容 S3 的服務需要使用路徑樣式。');
		}),
	urlStylePath: '路徑樣式',
	urlStyleVirtualHosted: '虛擬主機樣式',
};

export const ko: S3Translations = {
	accessKeyId: '액세스 키 ID',
	accessKeyIdDescription: 'S3 액세스 키 ID를 입력하세요.',
	accessKeyIdPlaceholder: '예: AKIAI...',
	bucket: '버킷 이름',
	bucketDescription: 'S3 버킷 이름을 입력하세요.',
	bucketPlaceholder: 'my-bucket',
	endpoint: '엔드포인트 URL',
	endpointDescription: 'S3 엔드포인트 URL을 입력하세요.',
	endpointPlaceholder: '예: https://s3.ap-northeast-2.amazonaws.com',
	prefix: '키 접두사',
	prefixDescription:
		'보관함을 동기화할 키 접두사를 설정하세요. “/”는 버킷의 루트 폴더를 뜻합니다.',
	prefixPlaceholder: '예: my-vault/',
	proxyUrl: '프록시 URL',
	proxyUrlDescription: '선택 사항인 프록시 URL을 통해 S3 요청을 전송합니다.',
	proxyUrlPlaceholder: '예: https://proxy.example.com',
	region: '리전',
	regionDescription: 'S3 버킷의 리전을 입력하세요.',
	regionPlaceholder: '예: ap-northeast-2',
	s3: 'S3',
	secretAccessKey: '비밀 액세스 키',
	secretAccessKeyDescription: 'Obsidian 키체인에 저장할 S3 비밀 액세스 키를 입력하세요.',
	sessionToken: '세션 토큰',
	sessionTokenDescription:
		'필요한 경우 AWS 세션 토큰을 설정하세요. 토큰은 Obsidian 키체인에 저장됩니다.',
	urlStyle: 'URL 방식',
	urlStyleDescription: () =>
		createFragment((frag) => {
			frag.appendText('S3 서비스의 URL 방식을 선택하세요. 가상 호스트 방식: ');
			frag.createEl('code', { text: 'https://bucket.s3.amazonaws.com' });
			frag.appendText('. 경로 방식: ');
			frag.createEl('code', { text: 'https://s3.amazonaws.com/bucket' });
			frag.appendText('. 일부 S3 호환 서비스는 경로 방식을 요구합니다.');
		}),
	urlStylePath: '경로 방식',
	urlStyleVirtualHosted: '가상 호스트 방식',
};
