import type { EncryptionTranslations } from '@/setting';

export const en: EncryptionTranslations = {
	considerMigratingRemote: 'Consider migrating remote',
	considerMigratingRemoteDescription:
		'A component in the encryption formula changed due to a change in Sync Engine. Your current encrypted remote files will be incompatible with the newest version after April 17, 2027. A manual remote migration is needed during the window.',
	critical: 'Critical',
	criticalLabelTooltip: 'Action required',
	detail: 'Detail',
	encryption: 'Encryption',
	encryptionDescription:
		'Encrypt files before upload and decrypt files when download. Encryption password is stored in Obsidian keychain.',
	encryptionWarning: ({ enable, backend }) =>
		createFragment((frag) => {
			if (enable) {
				frag.createEl('p', {
					text: 'You should be cautious about following points before enabling encryption:',
				});
				const ol = frag.createEl('ol');
				ol.createEl('li', { text: 'All subsequent uploads will be encrypted.' });
				ol.createEl('li', {
					text: "The encryption algorithm binds the decryption key to the server identity. This provides better security, but it also means that if you move encrypted files to a different server, you won't be able to decrypt it.",
				});
				ol.createEl('li', {
					text: 'For encryption and decryption to work, you should ensure that all devices are using the same account / ID of your backend, and all have encryption enabled with an identical encryption password.',
				});
				if (backend !== 'webdav' && backend !== 's3') {
					const li = ol.createEl('li', { text: 'Please do not choose the existing ' });
					li.createEl('code', { text: `sync-engine-*` });
					li.appendText(
						' secret in the Obsidian keychain, create a new and unique password instead.',
					);
				}
				ol.createEl('li', {
					text: 'Please avoid managing encrypted files manually on your backend.',
				});
			} else {
				frag.createEl('p', {
					text: 'You should be cautious about following points before disabling encryption:',
				});
				const ol = frag.createEl('ol');
				ol.createEl('li', {
					text: 'All subsequent uploads will be in plaintext without encryption.',
				});
				ol.createEl('li', { text: 'Please ensure all devices have encryption disabled.' });
			}
		}),
	migrationExplanation: () =>
		createFragment((frag) => {
			frag.createEl('p', {
				text: 'Sync Engine changed URL canonicalization standard, and since one of the factors of the decryption key derivation is the URL, your existing encrypted remote files cannot be decrypted once you switch to the new standard.',
			});
			const p = frag.createEl('p', {
				text: 'The compatibility window will be ended after April 17, 2027. Before that date, encryption can still function normally but a ',
			});
			p.createEl('a', {
				attr: { href: 'https://sync.consensia.cc/usage/remote-migration' },
				text: 'remote migration',
			});
			p.appendText(' needs to be performed.');
			frag.createEl('p', {
				text: 'We are very sorry to create such a trouble, but this is for sync correctness. The change should only affect a small range of users. If you see this, it means you are affected.',
			});
			frag.createEl('p', {
				text: 'If you are ready to switch to the new standard, please click "confirm". This action cannot be undone.',
			});
		}),
	pleaseSetPassword: 'Please set an encryption password!',
};

export const zh: EncryptionTranslations = {
	considerMigratingRemote: '考虑迁移远程数据',
	considerMigratingRemoteDescription:
		'由于 Sync Engine 的变更，加密公式中的某个组件发生了变化。您当前的加密远程文件在 2027 年 4 月 17 日之后将与最新版本不兼容。请在该窗口期内手动迁移远程数据。',
	critical: '重要',
	criticalLabelTooltip: '需要处理',
	detail: '详情',
	encryption: '加密',
	encryptionDescription:
		'在上传前加密文件，并在下载时解密文件。加密密码将存储在 Obsidian 钥匙串中。',
	encryptionWarning: ({ enable, backend }) =>
		createFragment((frag) => {
			if (enable) {
				frag.createEl('p', { text: '在启用加密之前，您需要注意以下几点：' });
				const ol = frag.createEl('ol');
				ol.createEl('li', { text: '后续的所有上传都将被加密。' });
				ol.createEl('li', {
					text: '该加密算法会将解密密钥与服务器身份绑定。这提供了更好的安全性，但这也意味着，如果您将加密文件移动到其他服务器，您将无法对其进行解密。',
				});
				ol.createEl('li', {
					text: '为使加密和解密正常工作，请确保所有设备都使用后端的相同账户 / ID，并且都已启用加密且使用完全相同的加密密码。',
				});
				if (backend !== 'webdav' && backend !== 's3') {
					const li = ol.createEl('li', { text: '请不要选择 Obsidian 钥匙串中已有的 ' });
					li.createEl('code', { text: `sync-engine-*` });
					li.appendText(' 机密，请改为创建一个全新且唯一的密码。');
				}
				ol.createEl('li', { text: '请避免在后端上手动管理已加密的文件。' });
			} else {
				frag.createEl('p', { text: '在禁用加密之前，您需要注意以下几点：' });
				const ol = frag.createEl('ol');
				ol.createEl('li', { text: '后续的所有上传都将以明文形式进行，不再加密。' });
				ol.createEl('li', { text: '请确保所有设备都已禁用加密。' });
			}
		}),
	migrationExplanation: () =>
		createFragment((frag) => {
			frag.createEl('p', {
				text: 'Sync Engine 更改了 URL 规范化标准，而 URL 是解密密钥推导的因子之一，因此一旦您切换到新标准，现有的加密远程文件将无法解密。',
			});
			const p = frag.createEl('p', {
				text: '兼容窗口将在 2027 年 4 月 17 日后结束。在该日期之前，加密功能仍可正常使用，但需要进行',
			});
			p.createEl('a', {
				attr: { href: 'https://sync.consensia.cc/zh-Hans/usage/remote-migration' },
				text: '远程迁移',
			});
			p.appendText('。');
			frag.createEl('p', {
				text: '很抱歉给您带来这样的麻烦，但这是为了保证同步的正确性。此变更只会影响少部分用户。如果您看到了此提示，说明您正是受影响的用户。',
			});
			frag.createEl('p', {
				text: '如果您已准备好切换到新标准，请点击“确认”。此操作无法撤销。',
			});
		}),
	pleaseSetPassword: '请设置加密密码！',
};

export const zhTW: EncryptionTranslations = {
	considerMigratingRemote: '考慮遷移遠端資料',
	considerMigratingRemoteDescription:
		'由於 Sync Engine 的變更，加密公式中的某個組件發生了變化。您目前的加密遠端檔案在 2027 年 4 月 17 日之後將與最新版本不相容。請在該窗口期內手動遷移遠端資料。',
	critical: '重要',
	criticalLabelTooltip: '需要處理',
	detail: '詳情',
	encryption: '加密',
	encryptionDescription:
		'在上傳前加密檔案，並在下載時解密檔案。加密密碼儲存於 Obsidian 金鑰圈中。',
	encryptionWarning: ({ enable, backend }) =>
		createFragment((frag) => {
			if (enable) {
				frag.createEl('p', { text: '在啟用加密前，請務必留意以下幾點：' });
				const ol = frag.createEl('ol');
				ol.createEl('li', { text: '後續的所有上傳都將進行加密。' });
				ol.createEl('li', {
					text: '此加密演算法會將解密金鑰與伺服器識別資訊綁定。這能提供更好的安全性，但也意味著若您將加密檔案移至其他伺服器，您將無法解密該檔案。',
				});
				ol.createEl('li', {
					text: '為使加密與解密正常運作，請確保所有裝置都使用後端的相同帳戶 / ID，且皆已啟用加密並使用完全相同的加密密碼。',
				});
				if (backend !== 'webdav' && backend !== 's3') {
					const li = ol.createEl('li', { text: '請不要選用 Obsidian 金鑰圈中已有的 ' });
					li.createEl('code', { text: `sync-engine-*` });
					li.appendText(' 機密，請改為建立一個全新且唯一的密碼。');
				}
				ol.createEl('li', { text: '請避免在後端上手動管理加密檔案。' });
			} else {
				frag.createEl('p', { text: '在停用加密前，請務必留意以下幾點：' });
				const ol = frag.createEl('ol');
				ol.createEl('li', { text: '後續的所有上傳都將以未加密的明文形式進行。' });
				ol.createEl('li', { text: '請確保所有裝置皆已停用加密。' });
			}
		}),
	migrationExplanation: () =>
		createFragment((frag) => {
			frag.createEl('p', {
				text: 'Sync Engine 變更了 URL 正規化標準，而 URL 是解密金鑰推導的因子之一，因此一旦您切換至新標準，現有的加密遠端檔案將無法解密。',
			});
			const p = frag.createEl('p', {
				text: '相容性窗口將於 2027 年 4 月 17 日後結束。在該日期之前，加密功能仍可正常運作，但需要進行',
			});
			p.createEl('a', {
				attr: { href: 'https://sync.consensia.cc/usage/remote-migration' },
				text: '遠端遷移',
			});
			p.appendText('。');
			frag.createEl('p', {
				text: '很抱歉造成您的困擾，但這是為了確保同步的正確性。此變更僅會影響少數使用者。若您看到此提示，代表您正是受影響的使用者。',
			});
			frag.createEl('p', {
				text: '若您已準備好切換至新標準，請點擊「確認」。此操作無法復原。',
			});
		}),
	pleaseSetPassword: '請設定加密密碼！',
};

export const ru: EncryptionTranslations = {
	considerMigratingRemote: 'Рассмотрите миграцию удалённого хранилища',
	considerMigratingRemoteDescription:
		'Из-за изменения в Sync Engine один из компонентов формулы шифрования изменился. Ваши текущие зашифрованные удалённые файлы станут несовместимы с новейшей версией после 17 апреля 2027 года. В течение этого окна необходимо вручную выполнить миграцию удалённого хранилища.',
	critical: 'Важно',
	criticalLabelTooltip: 'Требуется действие',
	detail: 'Подробности',
	encryption: 'Шифрование',
	encryptionDescription:
		'Шифровать файлы перед загрузкой на сервер и расшифровывать их при скачивании. Пароль шифрования хранится в связке ключей Obsidian.',
	encryptionWarning: ({ enable, backend }) =>
		createFragment((frag) => {
			if (enable) {
				frag.createEl('p', {
					text: 'Обратите внимание на следующее перед включением шифрования:',
				});
				const ol = frag.createEl('ol');
				ol.createEl('li', { text: 'Все последующие загрузки будут зашифрованы.' });
				ol.createEl('li', {
					text: 'Алгоритм шифрования привязывает ключ расшифровки к идентификатору сервера. Это обеспечивает более высокую безопасность, но также означает, что при перемещении зашифрованных файлов на другой сервер вы не сможете их расшифровать.',
				});
				ol.createEl('li', {
					text: 'Чтобы шифрование и расшифровка работали, убедитесь, что все устройства используют один и тот же аккаунт / ID вашего бэкенда и что на всех устройствах включено шифрование с одинаковым паролем шифрования.',
				});
				if (backend !== 'webdav' && backend !== 's3') {
					const li = ol.createEl('li', {
						text: 'Пожалуйста, не выбирайте существующий секрет ',
					});
					li.createEl('code', { text: `sync-engine-*` });
					li.appendText(
						' в связке ключей Obsidian, вместо этого создайте новый уникальный пароль.',
					);
				}
				ol.createEl('li', {
					text: 'Пожалуйста, избегайте ручного управления зашифрованными файлами на вашем бэкенде.',
				});
			} else {
				frag.createEl('p', {
					text: 'Обратите внимание на следующее перед отключением шифрования:',
				});
				const ol = frag.createEl('ol');
				ol.createEl('li', {
					text: 'Все последующие загрузки будут выполняться в открытом виде без шифрования.',
				});
				ol.createEl('li', {
					text: 'Убедитесь, что шифрование отключено на всех устройствах.',
				});
			}
		}),
	migrationExplanation: () =>
		createFragment((frag) => {
			frag.createEl('p', {
				text: 'Sync Engine изменил стандарт канонизации URL, а URL является одним из факторов вывода ключа расшифровки, поэтому ваши существующие зашифрованные удалённые файлы не удастся расшифровать после перехода на новый стандарт.',
			});
			const p = frag.createEl('p', {
				text: 'Окно совместимости закроется после 17 апреля 2027 года. До этой даты шифрование продолжит работать нормально, но необходимо выполнить ',
			});
			p.createEl('a', {
				attr: { href: 'https://sync.consensia.cc/usage/remote-migration' },
				text: 'миграцию удалённого хранилища',
			});
			p.appendText('.');
			frag.createEl('p', {
				text: 'Мы приносим извинения за причинённые неудобства, но это необходимо для корректности синхронизации. Изменение затронет лишь небольшую часть пользователей. Если вы видите это сообщение, значит, вы затронуты.',
			});
			frag.createEl('p', {
				text: 'Если вы готовы перейти на новый стандарт, нажмите «Подтвердить». Это действие нельзя отменить.',
			});
		}),
	pleaseSetPassword: 'Пожалуйста, задайте пароль для шифрования!',
};

export const ko: EncryptionTranslations = {
	considerMigratingRemote: '원격 데이터 마이그레이션 필요',
	considerMigratingRemoteDescription:
		'Sync Engine 변경으로 암호화 키 계산에 쓰이는 요소가 바뀌었습니다. 현재 암호화된 원격 파일은 2027년 4월 17일 이후 최신 버전과 호환되지 않습니다. 그 전에 원격 데이터를 수동으로 마이그레이션하세요.',
	critical: '중요',
	criticalLabelTooltip: '조치 필요',
	detail: '자세히',
	encryption: '암호화',
	encryptionDescription:
		'업로드 전에 파일을 암호화하고 다운로드할 때 복호화합니다. 암호화 비밀번호는 Obsidian 키체인에 저장됩니다.',
	encryptionWarning: ({ enable, backend }) =>
		createFragment((frag) => {
			frag.createEl('p', {
				text: enable
					? '암호화를 활성화하기 전에 다음 사항을 확인하세요.'
					: '암호화를 비활성화하기 전에 다음 사항을 확인하세요.',
			});
			const ol = frag.createEl('ol');
			if (enable) {
				ol.createEl('li', { text: '이후 업로드하는 모든 파일이 암호화됩니다.' });
				ol.createEl('li', {
					text: '암호화 알고리즘은 복호화 키를 서버 식별 정보에 연결하여 보안을 높입니다. 따라서 암호화된 파일을 다른 서버로 옮기면 복호화할 수 없습니다.',
				});
				ol.createEl('li', {
					text: '암호화와 복호화가 제대로 작동하려면 모든 기기에서 같은 백엔드 계정 또는 ID를 사용하고, 동일한 비밀번호로 암호화를 활성화하세요.',
				});
				if (backend !== 'webdav' && backend !== 's3') {
					const li = ol.createEl('li', { text: 'Obsidian 키체인에 있는 기존 ' });
					li.createEl('code', { text: 'sync-engine-*' });
					li.appendText(' 비밀값 대신 새 암호화 비밀번호를 만드세요.');
				}
				ol.createEl('li', { text: '백엔드에서 암호화된 파일을 직접 관리하지 마세요.' });
			} else {
				ol.createEl('li', {
					text: '이후 업로드하는 모든 파일은 암호화되지 않은 평문입니다.',
				});
				ol.createEl('li', { text: '모든 기기에서 암호화가 비활성화되어 있어야 합니다.' });
			}
		}),
	migrationExplanation: () =>
		createFragment((frag) => {
			frag.createEl('p', {
				text: 'Sync Engine의 URL 정규화 기준이 변경되었습니다. URL은 복호화 키 계산에 사용되므로 새 기준으로 전환하면 기존 암호화된 원격 파일을 복호화할 수 없습니다.',
			});
			const p = frag.createEl('p', {
				text: '호환 기간은 2027년 4월 17일 이후 종료됩니다. 그 전까지 암호화 기능을 계속 사용할 수 있지만 ',
			});
			p.createEl('a', {
				attr: { href: 'https://sync.consensia.cc/usage/remote-migration' },
				text: '원격 데이터 마이그레이션',
			});
			p.appendText('을 수행해야 합니다.');
			frag.createEl('p', {
				text: '동기화의 정확성을 위한 변경으로 일부 사용자에게 영향을 줍니다. 이 안내가 표시된다면 해당 변경의 영향을 받는 상태입니다.',
			});
			frag.createEl('p', {
				text: '새 기준으로 전환할 준비가 되었다면 “확인”을 누르세요. 이 작업은 되돌릴 수 없습니다.',
			});
		}),
	pleaseSetPassword: '암호화 비밀번호를 설정하세요!',
};
