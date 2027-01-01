import { OAUTH_AUTHORIZE_URL } from '@/dropbox/api';
import type { DropboxTranslations } from '@/setting';

export const en: DropboxTranslations = {
	authorizationFailed: (reason) => `Authorization failed: ${reason}`,
	baseDirectory: 'Base directory',
	baseDirectoryDescription: 'Set the folder inside the Dropbox app folder that holds this vault.',
	baseDirectoryPlaceholder: 'my-vault/',
	connect: 'Connect',
	connectAccount: 'Connect account',
	connectAccountDescription:
		'Click the button to connect to your Dropbox account. Approve access in your browser and Obsidian picks up the result automatically.',
	connectInstruction: (url) =>
		createFragment((frag) => {
			frag.appendText(
				'Please approve access in your browser, switch back to Obsidian when finished. Click "Open Dropbox" to visit ',
			);
			frag.createEl('a', { attr: { href: url } }).createEl('code', {
				text: OAUTH_AUTHORIZE_URL,
			});
			frag.appendText(' if the browser is not automatically opened.');
		}),
	connectSuccess: 'Connected to Dropbox account.',
	connectTitle: 'Connect Dropbox',
	disconnect: 'Disconnect',
	dropbox: 'Dropbox',
	openDropbox: 'Open Dropbox',
	useTrash: 'Delete to trash',
	useTrashDescription:
		'Move deleted files to the Dropbox trash instead of deleting them permanently. Dropbox clears its trash after 30 days.',
	waitingApproval: 'Waiting for approval…',
};

export const ru: DropboxTranslations = {
	authorizationFailed: (reason) => `Ошибка авторизации: ${reason}`,
	baseDirectory: 'Базовый каталог',
	baseDirectoryDescription:
		'Укажите папку в папке приложения Dropbox, в которой будет храниться это хранилище.',
	baseDirectoryPlaceholder: 'my-vault/',
	connect: 'Подключить',
	connectAccount: 'Подключить аккаунт',
	connectAccountDescription:
		'Нажмите кнопку, чтобы подключиться к вашему аккаунту Dropbox. Подтвердите доступ в браузере, и Obsidian автоматически получит результат.',
	connectInstruction: (url) =>
		createFragment((frag) => {
			frag.appendText(
				'Подтвердите доступ в браузере, затем вернитесь в Obsidian. Нажмите «Открыть Dropbox», чтобы перейти на ',
			);
			frag.createEl('a', { attr: { href: url } }).createEl('code', {
				text: OAUTH_AUTHORIZE_URL,
			});
			frag.appendText(', если браузер не открылся автоматически.');
		}),
	connectSuccess: 'Подключено к аккаунту Dropbox.',
	connectTitle: 'Подключение Dropbox',
	disconnect: 'Отключить',
	dropbox: 'Dropbox',
	openDropbox: 'Открыть Dropbox',
	useTrash: 'Удалять в корзину',
	useTrashDescription:
		'Перемещать удалённые файлы в корзину Dropbox вместо их безвозвратного удаления. Dropbox автоматически очищает корзину через 30 дней.',
	waitingApproval: 'Ожидание подтверждения…',
};

export const zhTW: DropboxTranslations = {
	authorizationFailed: (reason) => `驗證失敗：${reason}`,
	baseDirectory: '基礎目錄',
	baseDirectoryDescription: '設定 Dropbox 應用程式資料夾中用來存放此儲存庫的資料夾。',
	baseDirectoryPlaceholder: 'my-vault/',
	connect: '連線',
	connectAccount: '連結帳號',
	connectAccountDescription:
		'點擊按鈕以連結您的 Dropbox 帳號。在瀏覽器中核准存取權限後，Obsidian 會自動接收結果。',
	connectInstruction: (url) =>
		createFragment((frag) => {
			frag.appendText(
				'請在瀏覽器中核准存取權限，完成後切換回 Obsidian。若瀏覽器未自動開啟，請點擊「開啟 Dropbox」前往 ',
			);
			frag.createEl('a', { attr: { href: url } }).createEl('code', {
				text: OAUTH_AUTHORIZE_URL,
			});
			frag.appendText('。');
		}),
	connectSuccess: '已成功連線至 Dropbox 帳號。',
	connectTitle: '連結 Dropbox',
	disconnect: '中斷連線',
	dropbox: 'Dropbox',
	openDropbox: '開啟 Dropbox',
	useTrash: '移至垃圾桶',
	useTrashDescription:
		'刪除檔案時將其移至 Dropbox 垃圾桶而非永久刪除。Dropbox 會在 30 天後自動清理垃圾桶。',
	waitingApproval: '等待核准中…',
};

export const zh: DropboxTranslations = {
	authorizationFailed: (reason) => `授权失败：${reason}`,
	baseDirectory: '基础目录',
	baseDirectoryDescription: '设置 Dropbox 应用文件夹中存放此仓库的文件夹。',
	baseDirectoryPlaceholder: 'my-vault/',
	connect: '连接',
	connectAccount: '连接账号',
	connectAccountDescription:
		'点击按钮连接到您的 Dropbox 账号。在浏览器中批准访问后，Obsidian 会自动接收结果。',
	connectInstruction: (url) =>
		createFragment((frag) => {
			frag.appendText(
				'请在浏览器中批准访问，完成后切换回 Obsidian。若浏览器未自动打开，请点击“打开 Dropbox”前往 ',
			);
			frag.createEl('a', { attr: { href: url } }).createEl('code', {
				text: OAUTH_AUTHORIZE_URL,
			});
			frag.appendText('。');
		}),
	connectSuccess: '已连接至 Dropbox 账号。',
	connectTitle: '连接 Dropbox',
	disconnect: '断开连接',
	dropbox: 'Dropbox',
	openDropbox: '打开 Dropbox',
	useTrash: '移至回收站',
	useTrashDescription:
		'将删除的文件移动至 Dropbox 回收站，而非永久删除。Dropbox 会在 30 天后自动清空回收站。',
	waitingApproval: '等待批准中…',
};

export const ko: DropboxTranslations = {
	authorizationFailed: (reason) => `인증 실패: ${reason}`,
	baseDirectory: '기본 폴더',
	baseDirectoryDescription: 'Dropbox 앱 폴더 안에서 이 보관함을 저장할 폴더를 설정하세요.',
	baseDirectoryPlaceholder: 'my-vault/',
	connect: '연결',
	connectAccount: '계정 연결',
	connectAccountDescription:
		'버튼을 눌러 Dropbox 계정에 연결하세요. 브라우저에서 접근을 허용하면 Obsidian이 자동으로 승인 결과를 확인합니다.',
	connectInstruction: (url) =>
		createFragment((frag) => {
			frag.appendText(
				'브라우저에서 접근을 허용한 뒤 완료되면 Obsidian으로 돌아오세요. 브라우저가 자동으로 열리지 않으면 “Dropbox 열기”를 클릭해 ',
			);
			frag.createEl('a', { attr: { href: url } }).createEl('code', {
				text: OAUTH_AUTHORIZE_URL,
			});
			frag.appendText('에 접속하세요.');
		}),
	connectSuccess: 'Dropbox 계정에 연결했습니다.',
	connectTitle: 'Dropbox 연결',
	disconnect: '연결 해제',
	dropbox: 'Dropbox',
	openDropbox: 'Dropbox 열기',
	useTrash: '휴지통으로 이동',
	useTrashDescription:
		'삭제한 파일을 Dropbox 휴지통으로 옮깁니다. 휴지통에 있는 파일은 30일 후 영구 삭제됩니다.',
	waitingApproval: '승인 대기 중…',
};
