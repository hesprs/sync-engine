import type { Translations } from '@hesprs/sync-engine-sdk';

const ko: Translations = {
	addHeader: '헤더 추가',
	addRecord: '기록 추가',
	addSecretHeader: '비밀 헤더 추가',
	addSource: '소스 추가',
	addStrategy: '전략 추가',
	asymmetricStorage: '비대칭 저장소',
	asymmetricStorageDescription: () =>
		createFragment((frag) => {
			frag.appendText('동기화 속도를 크게 높이려면 ');
			frag.createEl('a', {
				attr: { href: 'https://sync.consensia.cc/deep-dive/asymmetric-storage' },
				text: '비대칭 저장소',
			});
			frag.appendText('를 사용하세요.');
		}),
	asymmetricStorageWarning: (flag) =>
		createFragment((frag) => {
			frag.createEl('p', {
				text: flag
					? '비대칭 저장소를 활성화하기 전에 다음 사항을 확인하세요.'
					: '비대칭 저장소를 비활성화하기 전에 다음 사항을 확인하세요.',
			});
			const ol = frag.createEl('ol');
			if (flag) {
				ol.createEl('li', {
					text: '원격 저장소는 더 이상 로컬 폴더 구조를 그대로 반영하지 않습니다. 모든 파일은 이름 앞에 임의 문자열 식별자가 붙은 상태로 기본 폴더에 계층 구조 없이 업로드됩니다.',
				});
				ol.createEl('li', {
					text: '원격 파일을 사람이 직접 읽을 수 있어야 한다면 이 기능을 활성화하지 마세요.',
				});
				ol.createEl('li', {
					text: '활성화한 뒤에는 모든 기기에서 비대칭 저장소가 활성화되어 있어야 합니다.',
				});
			} else {
				ol.createEl('li', { text: '이후 업로드는 로컬 폴더 구조를 그대로 반영합니다.' });
				ol.createEl('li', {
					text: '모든 기기에서 비대칭 저장소가 비활성화되어 있어야 합니다.',
				});
			}
		}),
	avoidAutoSyncWhenOffline: '오프라인 상태에서 자동 동기화 건너뛰기',
	avoidAutoSyncWhenOfflineDescription:
		'인터넷에 연결되어 있지 않으면 수동 동기화를 제외한 동기화를 알림 없이 건너뜁니다.',
	awaitingConfirmation: '확인 대기 중',
	awaitingConfirmationSubtitle: ({ total, conflict, deleteLocal, deleteRemote }) => {
		const details: Array<string> = [];
		if (deleteLocal !== 0) details.push(`로컬 항목 ${deleteLocal}개 삭제`);
		if (deleteRemote !== 0) details.push(`원격 항목 ${deleteRemote}개 삭제`);
		if (conflict !== 0) details.push(`충돌 ${conflict}개 해결`);
		return `총 ${total}개의 동기화 작업을 실행합니다${details.length ? `. 포함된 작업: ${details.join(', ')}` : ''}:`;
	},
	backend: '저장소 백엔드',
	backendDescription: '사용할 클라우드 서비스를 선택하세요. 저장소 백엔드는 모듈에서 제공합니다.',
	backendNotInstalled: (backend) => `“${backend}” 저장소 백엔드가 설치되어 있지 않습니다.`,
	bidirectional: '양방향 동기화',
	cancel: '취소',
	cancelled: '취소됨',
	cancelledSubtitle: '동기화가 취소되었습니다.',
	checkConnection: '연결 확인',
	checkConnectionFailed: '연결 확인 실패',
	checkConnectionSuccess: '연결 확인 성공',
	clear: '지우기',
	clearRecords: '기록 지우기',
	clearRecordsDescription:
		'Sync Engine은 로컬 파일과 원격 파일 사이의 동기화 작업을 결정하기 위해 동기화 상태를 기록합니다. 이 옵션으로 기록을 지울 수 있습니다. 주의: 기록을 지우면 동기화 작업에 대한 판단이 달라질 수 있습니다.',
	completed: '완료됨',
	completedSubtitle: (duration) => `동기화 완료 (${duration} 소요)`,
	confirm: '확인',
	confirmDeleteInAutoSync: '자동 동기화 시 삭제 확인',
	confirmDeleteInAutoSyncDescription:
		'자동 동기화로 로컬 파일이 삭제될 경우 예정된 작업을 확인한 뒤 실행합니다.',
	confirmTasksInSync: '수동 동기화 시 작업 확인',
	confirmTasksInSyncDescription:
		'수동으로 실행한 동기화에서 대기 중인 작업을 표시하고 확인 후 실행합니다.',
	conflictResolveStrategy: '충돌 해결 전략',
	conflictResolveStrategyDescription:
		'마지막 동기화 이후 로컬 파일과 원격 파일이 모두 변경되었을 때 충돌을 해결할 방법을 선택하세요. 모듈에서 더 많은 전략을 사용할 수 있습니다.',
	conflictResolveStrategyNotInstalled: (strategy) =>
		`“${strategy}” 충돌 해결 전략이 설치되어 있지 않습니다.`,
	controls: '제어',
	createLocalDir: '로컬 폴더 만들기',
	createRemoteDir: '원격 폴더 만들기',
	customHeaders: '사용자 지정 헤더',
	customHeadersDescription:
		'각 요청에 포함할 헤더를 추가합니다. 평문 또는 Obsidian 키체인에 저장할 수 있습니다.',
	deleteModule: '모듈 삭제',
	description: '설명',
	descriptionDescription: '모듈 카드에 표시할 설명을 설정하세요.',
	descriptionPlaceholder: '모듈 설명을 입력하세요',
	development: '개발',
	diffMatchPatch: '병합',
	disableModule: '모듈 비활성화',
	discoveredModules: ({ module, source }) =>
		`소스 ${source}개에서 모듈 ${module}개를 찾았습니다.`,
	dontSync: '동기화 안 함',
	download: '다운로드',
	downloadModule: '모듈 다운로드',
	edit: '편집',
	editModuleInformation: '모듈 정보 편집',
	enable: '활성화',
	enableDescription: '이 모듈을 불러올지 설정하세요.',
	enableModule: '모듈 활성화',
	executing: '실행 중',
	executingSubtitle: '작업 실행 중',
	export: '내보내기',
	exportLogsDescription:
		'플러그인 로그를 보관함 안의 파일로 내보냅니다. 입력란에서 로그를 내보낼 폴더를 지정하세요.',
	exportLogsDirectoryPlaceholder: '로그를 내보낼 폴더 입력',
	exportLogsFailed: '로그 내보내기 실패',
	exportLogsToFile: '로그를 파일로 내보내기',
	failed: '실패',
	failedSubtitle: (msg) => `동기화 실패: ${msg}`,
	failedToDownloadModule: (name) => `“${name}” 모듈을 다운로드하지 못했습니다`,
	failedToFetchSource: (url) => `“${url}”에서 모듈 목록을 가져오지 못했습니다`,
	failedToLoadModule: (name) => `“${name}” 모듈을 불러오지 못했습니다`,
	features: '기능',
	fileChange: '파일 변경',
	focusSync: '포커스 동기화',
	focusSyncDescription:
		'Obsidian을 다시 활성화하면 자동으로 동기화합니다. 마지막 동기화 이후의 최소 간격을 설정하세요.',
	focusSyncPlaceholder: '최소 간격 입력 (예: 30s, 1min)',
	globPlaceholder: '예: temp.md, .trash/**/*',
	headerKeyPlaceholder: '헤더 키',
	headerValuePlaceholder: '헤더 값',
	icon: '아이콘',
	iconDescription: () =>
		createFragment((frag) => {
			frag.appendText('모듈 카드에 표시할 아이콘을 설정하세요. 전체 아이콘 목록은 ');
			frag.createEl('a', {
				attr: { href: 'https://lucide.dev/icons/' },
				text: 'Lucide 아이콘 카탈로그',
			});
			frag.appendText('에서 확인할 수 있습니다.');
		}),
	iconPlaceholder: '아이콘 코드를 입력하세요 (예: puzzle)',
	idle: '대기 중',
	installModuleFromCode: '코드로 모듈 설치',
	installModuleFromFile: '파일에서 모듈 설치',
	installed: '설치됨',
	integrityCheckFailed:
		'무결성 검사에 실패했습니다. 누군가 모듈을 변조했을 수 있습니다. 원인을 알 수 없다면 모듈을 다시 설치하세요.',
	integrityVerification: '무결성 검증',
	integrityVerificationDescription: () =>
		createFragment((frag) => {
			frag.appendText('모듈을 불러올 때마다 해시를 검증하여 ');
			frag.createEl('strong', { text: '모듈을 악성 코드로 바꿔치기하는 공격을 방지합니다.' });
		}),
	justNow: '방금 전',
	keepLocal: '로컬 유지',
	keepRemote: '원격 유지',
	latestSurvive: '가장 최근에 수정한 파일 유지',
	loadingModules: '모듈 불러오는 중…',
	manualSync: '수동 동기화',
	match: '일치',
	matchLabelDescription: '이 설정은 모든 기기에서 같아야 합니다.',
	maxFileSize: '최대 파일 크기',
	maxFileSizeDescription:
		'동기화 중 이 크기를 초과하는 파일은 건너뜁니다. 저장 공간이 제한된 서비스에서 유용합니다. 입력란에서 파일 크기 제한을 조정하세요.',
	maxFileSizePlaceholder: '크기 제한 입력 (예: 10MB, 0.5GB)',
	maxMemoryConsumption: '최대 메모리 사용량',
	maxMemoryConsumptionDescription:
		'동기화 중 사용하는 메모리 양을 제한합니다. 메모리가 제한된 기기에서 유용합니다. 입력란에서 메모리 사용량 제한을 조정하세요.',
	maxMemoryConsumptionPlaceholder: '메모리 제한 입력 (예: 1GB, 200MB)',
	maxRequestConcurrency: '최대 동시 요청 수',
	maxRequestConcurrencyDescription:
		'동기화 중 동시에 실행할 요청 수를 제한합니다. 요청 빈도가 제한된 서비스에서 유용합니다. 입력란에서 동시 요청 수 제한을 조정하세요.',
	maxRequestConcurrencyPlaceholder: '동시 요청 수 입력',
	migrationInstruction: (enable) =>
		createFragment((frag) => {
			const previous = enable ? '비활성화' : '활성화';
			const p = frag.createEl('p', {
				text: `이 옵션을 ${previous}한 상태로 보관함을 동기화한 적이 있다면 원격 저장소 마이그레이션이 필요할 수 있습니다. 안전하게 수동 마이그레이션을 수행하는 방법은 `,
			});
			p.createEl('a', {
				attr: { href: 'https://sync.consensia.cc/usage/remote-migration' },
				text: '문서',
			});
			p.appendText(
				'를 참고하세요. 데이터 보호를 위해 Sync Engine은 마이그레이션을 자동으로 수행하지 않습니다. 원격 저장소의 마이그레이션을 이미 완료했다면 이 경고를 무시해도 됩니다.',
			);
			frag.createEl('p', { text: '설정을 변경하시겠습니까?' });
		}),
	minRequestInterval: '최소 요청 간격',
	minRequestIntervalDescription:
		'동기화 중 연속 요청 사이의 최소 간격을 설정합니다. 요청 빈도가 제한된 서비스에서 유용합니다. 입력란에서 요청 간격을 조정하세요.',
	minRequestIntervalPlaceholder: '간격 입력 (예: 1s, 500ms)',
	mirrorLocal: '로컬 기준 미러링',
	mirrorRemote: '원격 기준 미러링',
	miscellaneous: '기타',
	moduleAutoUpdate: '모듈 자동 업데이트',
	moduleAutoUpdateDescription:
		'모듈 소스에서 최신 버전을 받아 설치된 모듈을 자동으로 업데이트합니다.',
	moduleExtensionWarning: () =>
		createFragment((frag) => {
			frag.appendText('잘못된 모듈입니다. 파일 확장자는 ');
			frag.createEl('code', { text: '.js' });
			frag.appendText(' 또는 ');
			frag.createEl('code', { text: '.mjs' });
			frag.appendText('여야 합니다.');
		}),
	moduleManagement: '모듈 관리',
	moduleManagementDescription:
		'전용 페이지에서 모듈을 설치, 삭제, 업데이트하거나 편집할 수 있습니다. 모듈을 활성화하거나 비활성화할 수도 있습니다.',
	moduleSourcePlaceholder: 'https://example.com/modules.json',
	moduleSourcePublicKeyPlaceholder: '모듈 소스의 공개 키를 입력하세요',
	moduleSources: '모듈 소스',
	moduleSourcesDescription:
		'모듈 목록을 가져올 소스를 편집하세요. 소스를 추가하면 타사 Sync Engine 모듈도 설치할 수 있습니다.',
	moduleXInstalled: (x) => `“${x}” 모듈을 설치했습니다.`,
	moveLocal: '로컬 이동',
	moveRemote: '원격 이동',
	name: '이름',
	nameDescription: '모듈 카드에 표시할 이름을 설정하세요.',
	namePlaceholder: '모듈 표시 이름을 입력하세요',
	noHeaderConfigured: '설정된 헤더가 없습니다.',
	noInstalledModulesFound: '설치된 모듈이 없습니다.',
	noMatchingModulesFound: '일치하는 모듈이 없습니다.',
	noModulesAvailable: '사용 가능한 모듈이 없습니다.',
	noSourceConfigured: '설정된 소스가 없습니다.',
	noStrategyConfigured: '설정된 전략이 없습니다.',
	noSyncRuns: '아직 동기화 기록이 없습니다.',
	nonInteractiveManualSync: '비대화형 수동 동기화',
	noop: '이미 동기화됨',
	noopSubtitle: '이미 동기화되었습니다.',
	official: '공식',
	openReadme: '모듈 README 페이지 열기',
	openSyncView: '동기화 개요 열기',
	planning: '계획 중',
	planningSubtitle: '동기화 작업 계획 중',
	pleaseSetBackend: '저장소 백엔드를 설정하세요.',
	readmePage: 'README 페이지',
	readmePageDescription: '모듈의 README 페이지 주소를 설정하세요. 페이지가 없으면 비워 두세요.',
	readmePagePlaceholder: 'https://example.com/my-module',
	realtimeSync: '실시간 동기화',
	realtimeSyncDescription:
		'파일이 변경되면 자동으로 동기화를 실행합니다. 입력란에서 파일 변경 후 동기화를 실행하기까지의 지연 시간을 조정하세요.',
	realtimeSyncFastMode: '실시간 동기화 빠른 모드',
	realtimeSyncFastModeDescription:
		'캐시된 데이터를 재사용하고 불필요한 원격 탐색을 생략하여 실시간 동기화 속도를 높입니다.',
	realtimeSyncPlaceholder: '동기화 지연 시간 입력 (예: 500ms, 5s)',
	recordsCleared: '기록을 지웠습니다',
	refreshSources: '소스 새로 고침',
	remoteMigration: '원격 마이그레이션',
	removeLocal: '로컬 삭제',
	removeRecord: '기록 삭제',
	removeRemote: '원격 삭제',
	renameAndKeepBoth: '이름을 바꾸고 둘 다 유지',
	resolveConflict: '충돌 해결',
	save: '저장',
	scheduledSync: '예약 동기화',
	scheduledSyncDescription:
		'지정한 간격으로 동기화를 자동 실행합니다. 입력란에서 동기화 간격을 조정하세요.',
	scheduledSyncPlaceholder: '간격 입력 (예: 10min, 0.5h)',
	searchModules: '모듈 검색',
	selectAll: '모두 선택',
	settingTips: ({ labels, addLabel }) =>
		createFragment((frag) => {
			const p = frag.createEl('p', {
				text: 'Sync Engine을 선택해 주셔서 감사합니다. 각 설정에 대한 자세한 설명은 ',
			});
			p.createEl('a', {
				attr: { href: 'https://sync.consensia.cc/usage/settings' },
				text: '설정 문서',
			});
			p.appendText('를 참고하세요. 설정 표시:');
			const ul = frag.createEl('ul');
			for (const label of labels) {
				const li = ul.createEl('li');
				const flair = addLabel(li, label);
				flair.addClass('se-m-0');
				li.appendText(` ${flair.ariaLabel}`);
			}
		}),
	showInstalledOnly: '설치된 모듈만 표시',
	skip: '건너뛰기',
	someModulesHidden:
		'현재 Sync Engine 버전과 호환되지 않는 모듈은 숨겨져 있습니다. 전체 목록을 보려면 플러그인을 업데이트하세요.',
	speed: '속도',
	speedLabelDescription: '이 설정을 알맞게 조정하면 동기화 속도가 향상될 수 있습니다.',
	startNonInteractiveSync: '비대화형 동기화 시작',
	startSync: '동기화 시작',
	startupSync: '시작 시 동기화',
	startupSyncDescription:
		'플러그인을 시작한 뒤 지정한 지연 시간이 지나면 자동으로 동기화를 실행합니다. 입력란에서 지연 시간을 조정하세요.',
	startupSyncPlaceholder: '지연 시간 입력 (예: 5s, 1min)',
	stopSync: '동기화 중지',
	succeeded: '성공',
	syncStrategy: '동기화 전략',
	syncStrategyDescription:
		'Glob 규칙으로 파일마다 다른 동기화 전략을 지정하거나 특정 파일과 폴더를 동기화에서 제외할 수 있습니다.',
	syncStrategyNotInstalled: (strategy) => `“${strategy}” 동기화 전략이 설치되어 있지 않습니다.`,
	syncStrategyTips: () =>
		createFragment((frag) => {
			const intro = frag.createEl('p', { text: '동기화 전략은 ' });
			intro
				.createEl('a', {
					attr: { href: 'https://en.wikipedia.org/wiki/Glob_(programming)' },
				})
				.createEl('strong', { text: 'Glob 규칙' });
			intro.appendText('과 ');
			intro.createEl('strong', { text: '동기화 방향' });
			intro.appendText(
				'을 짝지어 순서대로 설정합니다. Glob 규칙은 대상 파일을 고르고, 동기화 방향은 변경 사항을 반영할 방향을 정합니다. 여러 규칙이 같은 파일에 일치하면 목록의 마지막 규칙이 적용됩니다.',
			);
			const pattern = frag.createEl('p', { text: 'Glob 규칙에는 경로 구분자로 ' });
			pattern.createEl('code', { text: '/' });
			pattern.appendText('를 사용하며 다음 패턴을 쓸 수 있습니다.');
			const patterns = frag.createEl('ul');
			for (const [key, text] of Object.entries({
				// oxlint-disable sort-keys
				'*': '경로 구간 하나 안에서 문자 0개 이상과 일치합니다.',
				'**': '경로 구간 0개 이상과 일치합니다.',
				'?': '문자 하나와 일치합니다.',
				'[abc]': '괄호 안의 문자 중 하나와 일치합니다.',
				'[!abc]': '괄호 안에 없는 문자 하나와 일치합니다.',
				'{a,b,c}': '나열한 패턴 중 하나와 일치합니다. 중괄호를 중첩할 수 있습니다.',
				// oxlint-enable sort-keys
			})) {
				const item = patterns.createEl('li');
				item.createEl('code', { text: key });
				item.appendText(` — ${text}`);
			}
			const folder = patterns.createEl('li');
			folder.createEl('code', { text: '/' });
			folder.appendText('로 끝나는 규칙은 폴더에만 일치합니다.');
			const root = patterns.createEl('li');
			root.createEl('code', { text: '/' });
			root.appendText(
				'로 시작하는 규칙은 보관함의 최상위 폴더부터 적용됩니다. 그 외에는 어느 깊이에서든 일치할 수 있습니다.',
			);
			const extension = patterns.createEl('li', { text: '파일 이름을 지정할 때는 ' });
			extension.createEl('code', { text: '.md' });
			extension.appendText('와 같은 확장자를 포함하세요.');
			patterns.createEl('li', { text: '규칙은 대소문자를 구분합니다.' });

			frag.createEl('p', { text: '기본 제공 동기화 방향' });
			const directions = frag.createEl('ul');
			for (const [name, text] of Object.entries({
				// oxlint-disable sort-keys
				'양방향 동기화': '양쪽의 변경 사항을 서로 반영합니다.',
				'로컬 기준 미러링': '로컬 변경 사항으로 원격 파일을 덮어씁니다.',
				'원격 기준 미러링': '원격 변경 사항으로 로컬 파일을 덮어씁니다.',
				'동기화 안 함': '규칙에 일치하는 파일을 동기화에서 제외합니다.',
				// oxlint-enable sort-keys
			})) {
				const item = directions.createEl('li');
				item.createEl('strong', { text: name });
				item.appendText(` — ${text}`);
			}
		}),
	syncView: '동기화 개요',
	update: '업데이트',
	updateAvailable: '업데이트 가능',
	updateDescription:
		'모듈 업데이트를 받을 소스를 입력하세요. 비워 두면 업데이트를 받지 않습니다.',
	updateModule: '모듈 업데이트',
	updatePlaceholder: 'https://example.com/modules.json',
	upload: '업로드',
	version: '버전',
	versionDescription: '업데이트 확인과 모듈 카드 표시에 사용할 버전을 설정하세요.',
	versionPlaceholder: '버전을 입력하세요 (예: 0.0.1)',
	warning: '경고',
	writeCode: '코드 작성',
	writeCodeDescription: '여기에 JavaScript로 모듈 코드를 작성하세요.',
	xConfigured: (count) => `${count}개 설정됨`,
	xEnabled: (count) => `${count}개 활성화됨`,
	xOperationsFailed: (count) => `작업 ${count}개 실패`,
	xSelected: (count) => `(${count}개 선택됨)`,
	xTimeAgo: (time) => `${time} 전`,
};

export default ko;
