import * as BT_HOST from 'BT_HOST'
import * as events from 'events'

class bt_host extends events.EventEmitter{
	constructor(options) {
		super();
        if (!options) {
            throw new Error('options is invalid');
        }

		if (this.inited == true) {
			throw new Error('bt_host already inited');
		}
        this.options = {
            deviceName: options.deviceName,
            conn_num_max: options.conn_num_max,
        };

		this.success = options.success|| function(){};
		this.failed = options.failed|| function(){};

		this._init();
	}

	_init() {
		console.log('bt_host native init')
		let result = BT_HOST.init(this.options);
		if (result == 0) {
			this.inited = true;
			console.log('bt host inited');
			this.success();
		} else {
			console.log('bt host init failed');
			this.failed();
		}
	}

	start_adv(params) {
		console.log('bt host start adv')
		if (this.inited == false) {
			throw new Error('bt host not initialed');
		}
	
		if (this.adv_flag == true) {
			this.stop_adv()
		}

		let result = BT_HOST.start_adv(params, function(conn_handle, connect){
			console.log('connect callback'/*+conn_handle+connect*/);
			if (connect) {
				this.adv_flag = false
				this.emit('connect', conn_handle);
			} else {
				this.emit('disconnect', conn_handle);
			}
    }.bind(this));
		if (result == 0) {
			this.adv_flag = true;
			if (params.success) {
				params.success();
			}
		} else {
			if (params.failed) {
				params.failed();
			}
		}
	}

	stop_adv(params) {
		if (this.inited == false) {
			throw new Error('bt host not initialed');
		}

		if (this.adv_flag == false) {
			return;
		}

		let result = BT_HOST.stop_adv();
		if (result == 0) {
			if (params.success) {
				params.success();
			}
			this.adv_flag = false;
		} else {
			if (params.failed) {
				params.failed();
			}
		}
	}

	start_scan(params) {
		console.log('bt host start scan')
		if (this.inited == false) {
			throw new Error('bt host not initialed');
		}
	
		if (this.scan_flag == true) {
			stop_scan()
		}

		let result = BT_HOST.start_scan(params, function(addr, addr_type, adv_type, adv_data, rssi){
			console.log('scan result callback'+' addr:'+addr+' data:'+adv_data);
        }.bind(this));
		if (result == 0) {
			this.scan_flag = true;
			if (params.success) {
				params.success();
			}
		} else {
			if (params.failed) {
				params.failed();
			}
		}
	}

	stop_scan(params) {
		if (this.inited == false) {
			throw new Error('bt host not initialed');
		}

		if (this.scan_flag == false) {
			return;
		}

		let result = BT_HOST.stop_scan();
		if (result == 0) {
			this.scan_flag = false;
			if (params.success) {
				params.success();
			}
		} else {
			if (params.failed) {
				params.failed();
			}
		}
	}

	add_service(params) {
		if (this.inited == false) {
			throw new Error('bt host not initialed');
		}
		console.log('srvc_cfg: ' + params.service);
		let result = BT_HOST.add_service(params.service, function(len, data){
			console.log('add_service: len: ' + len + ', data: ' + data);
			this.emit('onCharWrite', data);
		}.bind(this));
		console.log('add_service result: ' + result);
		if (result == 0) {
			if (params.success) {
				params.success();
			}
		} else {
			if (params.failed) {
				params.failed();
			}
		}
	}

	update_char(params) {
		if (this.inited == false) {
			throw new Error('bt host not initialed');
		}
		let result = BT_HOST.update_chars(params.arg);
		if (result == 0) {
			if (params.success) {
				params.success();
			}
		} else {
			if (params.failed) {
				params.failed();
			}
		}
	}

	/**
	 * 初始化 ble_host 自带 HOGP(HID over GATT) 服务
	 * 需先 open() 完成 ble_stack_init
	 */
	hid_init() {
		if (this.inited == false) {
			throw new Error('bt host not initialed');
		}
		return BT_HOST.hid_init();
	}

	/**
	 * 设置 HID Report Map（键盘报告描述符）
	 * @param {number[]} reportMap 报告描述符字节数组
	 */
	hid_set_report_map(reportMap) {
		if (this.inited == false) {
			throw new Error('bt host not initialed');
		}
		return BT_HOST.hid_set_report_map(reportMap);
	}

	/**
	 * 发送键盘输入报告（按下或释放）
	 * @param {number[]} keys 8 字节键盘报告
	 */
	hid_send_key(keys) {
		if (this.inited == false) {
			throw new Error('bt host not initialed');
		}
		return BT_HOST.hid_send_key(keys);
	}

	/**
	 * 发送通知（仅在 CCC 已使能时生效）
	 * @param {number[]} data 报告字节数组
	 */
	hid_notify_send(data) {
		if (this.inited == false) {
			throw new Error('bt host not initialed');
		}
		return BT_HOST.hid_notify_send(data);
	}
	/**
	 * 删除蓝牙配对持久化 KV（仅调试/显式清 bond 用）
	 * @param {string} key KV 键名
	 * @returns {number} aos_kv_del 返回值
	 */
	kv_del(key) {
		if (this.inited == false) {
			throw new Error('bt host not initialed');
		}
		return BT_HOST.kv_del(key);
	}

	/**
	 * 对当前连接主动发起安全请求（SMP Security Request）
	 * @param {number} level 安全等级：2 = 加密（L2），3 = 认证加密（L3）
	 * @returns {number} ble_stack_security 返回值
	 */
	security(level) {
		if (this.inited == false) {
			throw new Error('bt host not initialed');
		}
		return BT_HOST.security(level);
	}

	/**
	 * 显式清除本机全部配对 bond 信息（bt/keys、bt/sc、bt/ccc）
	 * 仅在用户主动要求重置配对时调用（如长按配对键）
	 * @returns {number[]} 每个 aos_kv_del 的返回值
	 */
	clearBond() {
		if (this.inited == false) {
			throw new Error('bt host not initialed');
		}
		var ret = [];
		ret.push(this.kv_del('bt/keys/105fadc872780'));
		ret.push(this.kv_del('bt/sc/105fadc872780'));
		ret.push(this.kv_del('bt/ccc/105fadc872780'));
		return ret;
	}
}

export function open(options) {
    return new bt_host(options);
}
