import type { WebdavTranslations } from '@/setting';
import type { Fragment, Snippet } from '@hesprs/sync-engine-sdk';

function createCapabilityDesc({
	supporting,
	unsupporting,
	defaulting,
}: {
	supporting: Snippet<string>;
	unsupporting: Snippet<string>;
	defaulting: Snippet<string>;
}) {
	return ({
			description,
			supported,
			unsupported,
			defaulted,
		}: {
			description: string | Fragment;
			supported: string;
			unsupported: string;
			defaulted: string;
		}): Fragment =>
		() =>
			createFragment((frag) => {
				frag.createEl('p', {
					text: typeof description === 'string' ? description : description(),
				});
				const ul = frag.createEl('ul');
				ul.createEl('li', { text: supporting(supported) });
				ul.createEl('li', { text: unsupporting(unsupported) });
				frag.createEl('p', { text: defaulting(defaulted) });
			});
}

const enCapabilityDesc = createCapabilityDesc({
	defaulting: (def) => `Leave it ${def} if your server isn't mentioned above.`,
	supporting: (supported) => `Support this: ${supported}.`,
	unsupporting: (unsupported) => `Don't support this: ${unsupported}.`,
});
const koCapabilityDesc = createCapabilityDesc({
	defaulting: (def) => `사용 중인 서버가 목록에 없으면 ${def} 상태로 두세요.`,
	supporting: (supported) => `지원하는 서버: ${supported}`,
	unsupporting: (unsupported) => `지원하지 않는 서버: ${unsupported}`,
});
const zhCapabilityDesc = createCapabilityDesc({
	defaulting: (def) => `如果您的服务器不在上述列表中，保持${def}。`,
	supporting: (supported) => `支持此功能：${supported}。`,
	unsupporting: (unsupported) => `不支持此功能：${unsupported}。`,
});
const ruCapabilityDesc = createCapabilityDesc({
	defaulting: (def) => `Если ваш сервер не упомянут выше, оставьте ${def}.`,
	supporting: (supported) => `Поддерживают: ${supported}.`,
	unsupporting: (unsupported) => `Не поддерживают: ${unsupported}.`,
});
const zhTWCapsDesc = createCapabilityDesc({
	defaulting: (def) => `如果您的伺服器不在上述列表中，保持${def}。`,
	supporting: (supported) => `支援此功能：${supported}。`,
	unsupporting: (unsupported) => `不支援此功能：${unsupported}。`,
});

export const en: WebdavTranslations = {
	baseDirectory: 'Base directory',
	baseDirectoryDescription:
		'Configure the folder on WebDAV that your vault will be synced to. "/" stands for the root directory.',
	baseDirectoryPlaceholder: 'Enter the directory',
	capabilities: 'Capabilities',
	capabilitiesDescription:
		'Different WebDAV servers support different features. Fine-tuning those features gives you a better syncing experience.',
	chunkedUpload: 'Chunked upload',
	chunkedUploadDescription: enCapabilityDesc({
		defaulted: 'disabled',
		description:
			'Enable Nextcloud-style chunked upload to reduce memory pressure, instead of uploading the entire file directly.',
		supported: 'Nextcloud and ownCloud',
		unsupported: 'almost WebDAV servers',
	}),
	depthInfinity: 'Use "Depth: infinity"',
	depthInfinityDescription: enCapabilityDesc({
		defaulted: 'disabled',
		description: () =>
			createFragment((frag) => {
				frag.createEl('code', { text: 'Depth: infinity' });
				frag.appendText(
					' is a special header to require WebDAV servers to list all files in one response. This could speed up remote discovery, but there\'s zero performance benefit if "Asymmetric storage" is enabled.',
				);
			}),
		supported: 'most WebDAV servers',
		unsupported:
			'InfiniCLOUD and Nutstore, also OpenCloud, Apache, and Synology WebDAV unless explicitly enabled',
	}),
	endpoint: 'Server URL',
	endpointDescription: 'Enter the URL to the root directory on the WebDAV server.',
	endpointPlaceholder: 'https://example.com/webdav',
	fileMetadata: 'File metadata',
	fileMetadataDescription: enCapabilityDesc({
		defaulted: 'enabled',
		description: () =>
			createFragment((frag) => {
				frag.appendText('Store file metadata upon file upload via WebDAV ');
				frag.createEl('code', { text: 'PROPPATCH' });
				frag.appendText(
					' and retrieve upon download. Enabling this preserves metadata (e.g. file creation and modification time) across devices.',
				);
			}),
		supported: 'almost WebDAV servers',
		unsupported: 'Nutstore, Feiniu and Rclone WebDAV',
	}),
	password: 'Password',
	passwordDescription:
		'Enter your account password. The password is stored in Obsidian keychain.',
	pleaseConfigureAccount: 'Please configure WebDAV account!',
	timestampHeaders: 'Timestamp headers',
	timestampHeadersDescription: enCapabilityDesc({
		defaulted: 'disabled',
		description: () =>
			createFragment((frag) => {
				frag.appendText('Send ');
				frag.createEl('code', { text: 'X-OC-Mtime' });
				frag.appendText(' and ');
				frag.createEl('code', { text: 'X-OC-Ctime' });
				frag.appendText(
					' headers when uploading files. Enabling this makes file creation and modification time displayed at server side.',
				);
			}),
		supported: 'Nextcloud, ownCloud, Rclone WebDAV, Fastmail Files, and so on',
		unsupported: 'most WebDAV servers',
	}),
	username: 'Username',
	usernameDescription: 'Enter your WebDAV account username.',
	usernamePlaceholder: 'Enter your username',
	webdav: 'WebDAV',
};

export const zh: WebdavTranslations = {
	baseDirectory: '根目录',
	baseDirectoryDescription: '配置您的 vault 将同步到的 WebDAV 文件夹。"/" 代表根目录。',
	baseDirectoryPlaceholder: '请输入目录',
	capabilities: '功能',
	capabilitiesDescription:
		'不同的 WebDAV 服务器支持不同的功能。微调这些功能可以获得更好的同步体验。',
	chunkedUpload: '分块上传',
	chunkedUploadDescription: zhCapabilityDesc({
		defaulted: '禁用',
		description: '启用 Nextcloud 风格的分块上传，而非直接上传整个文件，以减轻内存压力。',
		supported: 'Nextcloud 和 ownCloud',
		unsupported: '大多数 WebDAV 服务器',
	}),
	depthInfinity: '使用 "Depth: infinity"',
	depthInfinityDescription: zhCapabilityDesc({
		defaulted: '禁用',
		description: () =>
			createFragment((frag) => {
				frag.createEl('code', { text: 'Depth: infinity' });
				frag.appendText(
					' 是发送给 WebDAV 服务器的特殊请求头，要求其在单次响应中列出所有文件。这可以加速远程探测，但如果已启用"非对称存储"，则不会带来任何性能提升。',
				);
			}),
		supported: '大多数 WebDAV 服务器',
		unsupported: 'InfiniCLOUD 和坚果云，以及 OpenCloud、Apache 和群晖 WebDAV（除非已明确启用）',
	}),
	endpoint: '服务器 URL',
	endpointDescription: '请输入 WebDAV 服务器上根目录的 URL。',
	endpointPlaceholder: 'https://example.com/webdav',
	fileMetadata: '文件元数据',
	fileMetadataDescription: zhCapabilityDesc({
		defaulted: '启用',
		description: () =>
			createFragment((frag) => {
				frag.appendText('在文件上传时通过 WebDAV ');
				frag.createEl('code', { text: 'PROPPATCH' });
				frag.appendText(
					' 存储文件元数据，并在下载时读取。启用此功能可跨设备保留元数据（如文件创建和修改时间）。',
				);
			}),
		supported: '大多数 WebDAV 服务器',
		unsupported: '坚果云、飞牛和 Rclone WebDAV',
	}),
	password: '密码',
	passwordDescription: '请输入您的账户密码。密码将存储在 Obsidian 钥匙串中。',
	pleaseConfigureAccount: '请配置 WebDAV 账户！',
	timestampHeaders: '时间戳请求头',
	timestampHeadersDescription: zhCapabilityDesc({
		defaulted: '禁用',
		description: () =>
			createFragment((frag) => {
				frag.appendText('在上传文件时发送 ');
				frag.createEl('code', { text: 'X-OC-Mtime' });
				frag.appendText(' 和 ');
				frag.createEl('code', { text: 'X-OC-Ctime' });
				frag.appendText(' 请求头。启用此功能可使服务器端显示文件的创建和修改时间。');
			}),
		supported: 'Nextcloud、ownCloud、Rclone WebDAV、Fastmail Files 等',
		unsupported: '大多数 WebDAV 服务器',
	}),
	username: '用户名',
	usernameDescription: '请输入您的 WebDAV 账户用户名。',
	usernamePlaceholder: '请输入您的用户名',
	webdav: 'WebDAV',
};

export const ru: WebdavTranslations = {
	baseDirectory: 'Базовый каталог',
	baseDirectoryDescription:
		'Настройте корневую папку на сервере WebDAV, с которой будет синхронизироваться ваше хранилище. «/» обозначает корневой каталог.',
	baseDirectoryPlaceholder: 'Введите путь к каталогу',
	capabilities: 'Возможности',
	capabilitiesDescription:
		'Разные серверы WebDAV поддерживают разные функции. Тонкая настройка этих функций улучшит качество синхронизации.',
	chunkedUpload: 'Загрузка частями',
	chunkedUploadDescription: ruCapabilityDesc({
		defaulted: 'выключено',
		description:
			'Включите загрузку частями в стиле Nextcloud вместо прямой отправки файла целиком для снижения нагрузки на память.',
		supported: 'Nextcloud и ownCloud',
		unsupported: 'большинство серверов WebDAV',
	}),
	depthInfinity: 'Использовать «Depth: infinity»',
	depthInfinityDescription: ruCapabilityDesc({
		defaulted: 'выключено',
		description: () =>
			createFragment((frag) => {
				frag.createEl('code', { text: 'Depth: infinity' });
				frag.appendText(
					' — это специальный заголовок, отправляемый на сервер WebDAV, требующий от него вернуть список всех файлов в одном ответе. Это может ускорить сканирование удалённых файлов, но если включено «Асимметричное хранилище», прироста производительности не будет.',
				);
			}),
		supported: 'большинство серверов WebDAV',
		unsupported:
			'InfiniCLOUD и Nutstore, а также OpenCloud, Apache и Synology WebDAV, если явно не включено',
	}),
	endpoint: 'URL-адрес сервера',
	endpointDescription: 'Введите URL-адрес корневого каталога на сервере WebDAV.',
	endpointPlaceholder: 'https://example.com/webdav',
	fileMetadata: 'Метаданные файлов',
	fileMetadataDescription: ruCapabilityDesc({
		defaulted: 'включено',
		description: () =>
			createFragment((frag) => {
				frag.appendText('Сохраняйте метаданные файлов при загрузке через WebDAV ');
				frag.createEl('code', { text: 'PROPPATCH' });
				frag.appendText(
					' и получайте их при скачивании. Включение этой функции сохраняет метаданные (например, время создания и изменения файла) между устройствами.',
				);
			}),
		supported: 'большинство серверов WebDAV',
		unsupported: 'Nutstore, Feiniu и Rclone WebDAV',
	}),
	password: 'Пароль',
	passwordDescription:
		'Введите пароль от вашего аккаунта. Пароль хранится в связке ключей Obsidian.',
	pleaseConfigureAccount: 'Пожалуйста, настройте учётную запись WebDAV!',
	timestampHeaders: 'Заголовки времени',
	timestampHeadersDescription: ruCapabilityDesc({
		defaulted: 'выключено',
		description: () =>
			createFragment((frag) => {
				frag.appendText('Отправляйте заголовки ');
				frag.createEl('code', { text: 'X-OC-Mtime' });
				frag.appendText(' и ');
				frag.createEl('code', { text: 'X-OC-Ctime' });
				frag.appendText(
					' при загрузке файлов. Включение этой функции отображает время создания и изменения файлов на стороне сервера.',
				);
			}),
		supported: 'Nextcloud, ownCloud, Rclone WebDAV, Fastmail Files и другие',
		unsupported: 'большинство серверов WebDAV',
	}),
	username: 'Имя пользователя',
	usernameDescription: 'Введите имя пользователя вашей учётной записи WebDAV.',
	usernamePlaceholder: 'Введите имя пользователя',
	webdav: 'WebDAV',
};

export const zhTW: WebdavTranslations = {
	baseDirectory: '基礎目錄',
	baseDirectoryDescription: '設定 WebDAV 上儲存庫要同步到的資料夾。「/」代表根目錄。',
	baseDirectoryPlaceholder: '輸入目錄',
	capabilities: '功能',
	capabilitiesDescription:
		'不同的 WebDAV 伺服器支援不同的功能。微調這些功能可以獲得更好的同步體驗。',
	chunkedUpload: '分塊上傳',
	chunkedUploadDescription: zhTWCapsDesc({
		defaulted: '停用',
		description: '啟用 Nextcloud 風格的分塊上傳以替代直接上傳完整檔案，進而降低記憶體負擔。',
		supported: 'Nextcloud 和 ownCloud',
		unsupported: '大多數 WebDAV 伺服器',
	}),
	depthInfinity: '使用「Depth: infinity」',
	depthInfinityDescription: zhTWCapsDesc({
		defaulted: '停用',
		description: () =>
			createFragment((frag) => {
				frag.createEl('code', { text: 'Depth: infinity' });
				frag.appendText(
					' 是發送給 WebDAV 伺服器的特殊標頭，要求伺服器在單一回應中列出所有檔案。這能加速遠端檔案掃描，但若已啟用「非對稱儲存」，此選項將不會帶來任何效能提升。',
				);
			}),
		supported: '大多數 WebDAV 伺服器',
		unsupported: 'InfiniCLOUD 和堅果雲，以及 OpenCloud、Apache 和群暉 WebDAV（除非已明確啟用）',
	}),
	endpoint: '伺服器 URL',
	endpointDescription: '輸入 WebDAV 伺服器上根目錄的 URL。',
	endpointPlaceholder: 'https://example.com/webdav',
	fileMetadata: '檔案元資料',
	fileMetadataDescription: zhTWCapsDesc({
		defaulted: '啟用',
		description: () =>
			createFragment((frag) => {
				frag.appendText('在檔案上傳時透過 WebDAV ');
				frag.createEl('code', { text: 'PROPPATCH' });
				frag.appendText(
					' 儲存檔案元資料，並在下載時讀取。啟用此功能可跨裝置保留元資料（如檔案建立和修改時間）。',
				);
			}),
		supported: '大多數 WebDAV 伺服器',
		unsupported: '堅果雲、飛牛和 Rclone WebDAV',
	}),
	password: '密碼',
	passwordDescription: '輸入您的帳號密碼。密碼將儲存於 Obsidian 金鑰圈中。',
	pleaseConfigureAccount: '請設定 WebDAV 帳號！',
	timestampHeaders: '時間戳標頭',
	timestampHeadersDescription: zhTWCapsDesc({
		defaulted: '停用',
		description: () =>
			createFragment((frag) => {
				frag.appendText('在上傳檔案時發送 ');
				frag.createEl('code', { text: 'X-OC-Mtime' });
				frag.appendText(' 和 ');
				frag.createEl('code', { text: 'X-OC-Ctime' });
				frag.appendText(' 標頭。啟用此功能可使伺服器端顯示檔案的建立和修改時間。');
			}),
		supported: 'Nextcloud、ownCloud、Rclone WebDAV、Fastmail Files 等',
		unsupported: '大多數 WebDAV 伺服器',
	}),
	username: '使用者名稱',
	usernameDescription: '輸入您的 WebDAV 帳號使用者名稱。',
	usernamePlaceholder: '輸入您的使用者名稱',
	webdav: 'WebDAV',
};

export const ko: WebdavTranslations = {
	baseDirectory: '기본 폴더',
	baseDirectoryDescription:
		'보관함을 동기화할 WebDAV 서버의 폴더를 설정하세요. “/”는 루트 폴더를 뜻합니다.',
	baseDirectoryPlaceholder: '폴더 경로를 입력하세요',
	capabilities: '서버 지원 기능',
	capabilitiesDescription:
		'WebDAV 서버마다 지원하는 기능이 다릅니다. 서버에 맞게 설정하면 동기화 성능을 개선할 수 있습니다.',
	chunkedUpload: '분할 업로드',
	chunkedUploadDescription: koCapabilityDesc({
		defaulted: '비활성화',
		description:
			'Nextcloud 방식으로 파일을 여러 조각으로 나누어 업로드하면 메모리 사용량을 줄일 수 있습니다.',
		supported: 'Nextcloud, ownCloud',
		unsupported: '대부분의 WebDAV 서버',
	}),
	depthInfinity: '“Depth: infinity” 사용',
	depthInfinityDescription: koCapabilityDesc({
		defaulted: '비활성화',
		description: () =>
			createFragment((frag) => {
				frag.createEl('code', { text: 'Depth: infinity' });
				frag.appendText(
					' 헤더를 사용하면 WebDAV 서버에 모든 파일의 목록을 한 번에 요청합니다. 원격 파일을 더 빠르게 찾을 수 있지만 “비대칭 저장소”가 활성화되어 있으면 성능 차이가 없습니다.',
				);
			}),
		supported: '대부분의 WebDAV 서버',
		unsupported:
			'InfiniCLOUD, Nutstore 및 이 기능을 별도로 활성화하지 않은 OpenCloud, Apache, Synology WebDAV',
	}),
	endpoint: '서버 URL',
	endpointDescription: 'WebDAV 서버의 루트 폴더 URL을 입력하세요.',
	endpointPlaceholder: 'https://example.com/webdav',
	fileMetadata: '파일 메타데이터',
	fileMetadataDescription: koCapabilityDesc({
		defaulted: '활성화',
		description: () =>
			createFragment((frag) => {
				frag.appendText('파일을 업로드할 때 WebDAV의 ');
				frag.createEl('code', { text: 'PROPPATCH' });
				frag.appendText(
					' 요청으로 메타데이터를 저장하고 다운로드할 때 불러옵니다. 파일 생성 시각과 수정 시각 등의 메타데이터를 기기 간에 유지할 수 있습니다.',
				);
			}),
		supported: '대부분의 WebDAV 서버',
		unsupported: 'Nutstore, Feiniu 및 Rclone WebDAV',
	}),
	password: '비밀번호',
	passwordDescription: '계정 비밀번호를 입력하세요. 비밀번호는 Obsidian 키체인에 저장됩니다.',
	pleaseConfigureAccount: 'WebDAV 계정을 설정하세요.',
	timestampHeaders: '타임스탬프 헤더',
	timestampHeadersDescription: koCapabilityDesc({
		defaulted: '비활성화',
		description: () =>
			createFragment((frag) => {
				frag.appendText('파일을 업로드할 때 ');
				frag.createEl('code', { text: 'X-OC-Mtime' });
				frag.appendText(' 및 ');
				frag.createEl('code', { text: 'X-OC-Ctime' });
				frag.appendText(
					' 헤더를 전송합니다. 서버에서 파일 생성 시각과 수정 시각을 확인할 수 있습니다.',
				);
			}),
		supported: 'Nextcloud, ownCloud, Rclone WebDAV, Fastmail Files 등',
		unsupported: '대부분의 WebDAV 서버',
	}),
	username: '사용자 이름',
	usernameDescription: 'WebDAV 계정의 사용자 이름을 입력하세요.',
	usernamePlaceholder: '사용자 이름을 입력하세요',
	webdav: 'WebDAV',
};
