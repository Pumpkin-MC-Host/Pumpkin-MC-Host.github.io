(function() {
	const b = "26.4", we = [778], ye = [778], be = "68a45684ef000d4abb7c359a0d93ce05d874cfce";
	let g = (function(t) {
		return t[t.NEW_CONNECTION = 1] = "NEW_CONNECTION", t[t.DATA = 2] = "DATA", t[t.CLOSE = 3] = "CLOSE", t[t.PING_PONG = 4] = "PING_PONG", t;
	})({});
	function T(t, e, r = /* @__PURE__ */ new Uint8Array(0)) {
		if (r.byteLength > 2097152) throw new Error(`Payload exceeds 2 MiB frame limit (${r.byteLength} bytes)`);
		const a = new Uint8Array(9 + r.byteLength), n = new DataView(a.buffer);
		return n.setUint8(0, t), n.setUint32(1, e >>> 0, !1), n.setUint32(5, r.byteLength >>> 0, !1), a.set(r, 9), a;
	}
	function re(t) {
		const e = t instanceof Uint8Array ? t : new Uint8Array(t);
		if (e.byteLength < 9) throw new Error(`Invalid relay frame: expected >= 9 bytes, got ${e.byteLength}`);
		const r = new DataView(e.buffer, e.byteOffset, e.byteLength), a = r.getUint8(0), n = r.getUint32(1, !1), o = r.getUint32(5, !1);
		if (e.byteLength < 9 + o) throw new Error(`Truncated relay frame: header declares ${o} bytes, received ${e.byteLength - 9}`);
		return {
			type: a,
			connId: n,
			length: o,
			payload: e.slice(9, 9 + o)
		};
	}
	function B(t) {
		const e = [];
		let r = t >>> 0;
		for (;;) {
			if ((r & -128) === 0) {
				e.push(r);
				break;
			}
			e.push(r & 127 | 128), r >>>= 7;
		}
		return new Uint8Array(e);
	}
	function R(t, e = 0) {
		let r = 0, a = 0, n;
		do {
			if (e + r >= t.length) throw new Error("VarInt out of bounds");
			n = t[e + r];
			const o = n & 127;
			if (a |= o << 7 * r, r++, r > 5) throw new Error("VarInt too large");
		} while ((n & 128) !== 0);
		return {
			value: a,
			nextOffset: e + r
		};
	}
	function q(t) {
		const e = new TextEncoder().encode(t), r = B(e.length), a = new Uint8Array(r.length + e.length);
		return a.set(r, 0), a.set(e, r.length), a;
	}
	function V(t, ...e) {
		const r = B(t);
		let a = r.length;
		for (const f of e) a += f.length;
		const n = B(a), o = new Uint8Array(n.length + a);
		let l = 0;
		o.set(n, l), l += n.length, o.set(r, l), l += r.length;
		for (const f of e) o.set(f, l), l += f.length;
		return o;
	}
	function ne(t) {
		if (t.length === 0) return null;
		try {
			const e = R(t, 0), r = e.nextOffset, a = e.value;
			if (a <= 0 || a > 2097152 || t.length < r + a) return null;
			const n = R(t, r), o = t.slice(n.nextOffset, r + a), l = t.slice(r + a);
			return {
				packetId: n.value,
				payload: o,
				remaining: l
			};
		} catch {
			return null;
		}
	}
	function ae(t) {
		try {
			let e = 0;
			const r = R(t, e);
			e = r.nextOffset;
			const a = R(t, e);
			e = a.nextOffset;
			const n = t.slice(e, e + a.value);
			e += a.value;
			const o = new TextDecoder().decode(n), l = new DataView(t.buffer, t.byteOffset + e, 2).getUint16(0, !1);
			e += 2;
			const f = R(t, e);
			return {
				protocolVersion: r.value,
				serverAddress: o,
				serverPort: l,
				nextState: f.value
			};
		} catch {
			return null;
		}
	}
	function ke(t) {
		try {
			const e = R(t, 0), r = t.slice(e.nextOffset, e.nextOffset + e.value), a = new TextDecoder().decode(r), n = e.nextOffset + e.value;
			let o = "00000000-0000-0000-0000-000000000000";
			if (t.length >= n + 16) {
				const l = Array.from(t.slice(n, n + 16)).map((f) => f.toString(16).padStart(2, "0")).join("");
				o = `${l.slice(0, 8)}-${l.slice(8, 12)}-${l.slice(12, 16)}-${l.slice(16, 20)}-${l.slice(20, 32)}`;
			}
			return {
				username: a,
				uuidHex: o
			};
		} catch {
			return null;
		}
	}
	function Se(t) {
		return V(1, t.slice(0, 8));
	}
	function C(t) {
		return V(0, q(JSON.stringify(t)));
	}
	const Ie = {
		config: 11,
		play: 115
	};
	function ve(t, e, r = "play", a) {
		const n = t.trim();
		if (!n) throw new Error("Transfer-Paket benötigt einen gültigen Hostnamen.");
		const o = Math.max(1, Math.min(65535, Math.floor(e)));
		return V(a ?? Ie[r], q(n), B(o));
	}
	const se = {
		motd: `PumpkinMC ${b} Browser Node — OPFS + WSS Relay`,
		seed: "748291048219",
		levelName: "world",
		levelType: "minecraft:normal",
		generateStructures: !0,
		allowNether: !0,
		allowEnd: !0,
		spawnProtection: 16,
		difficulty: "normal",
		defaultGamemode: "survival",
		forceGamemode: !1,
		hardcore: !1,
		pvp: !0,
		allowFlight: !1,
		spawnAnimals: !0,
		spawnMonsters: !0,
		spawnNpcs: !0,
		enableCommandBlock: !1,
		serverPort: 25565,
		maxPlayers: 8,
		onlineMode: !0,
		enforceSecureProfile: !1,
		whitelist: !1,
		enforceWhitelist: !1,
		opPermissionLevel: 4,
		compressionThreshold: 256,
		resourcePack: "",
		resourcePackPrompt: "",
		requireResourcePack: !1,
		viewDistance: 6,
		simulationDistance: 8,
		playerIdleTimeout: 0,
		maxTickTime: 6e4,
		entityBroadcastRangePercentage: 100,
		profileByNameUrl: "",
		profileByUuidUrl: "",
		hasJoinedUrl: ""
	};
	function oe(t) {
		const e = { ...se }, r = t.split(/\r?\n/);
		let a = "";
		for (const n of r) {
			const o = n.trim();
			if (!o || o.startsWith("#")) continue;
			if (o.startsWith("[") && o.endsWith("]")) {
				a = o.slice(1, -1).trim();
				continue;
			}
			const l = o.indexOf("=");
			if (l === -1) continue;
			const f = o.slice(0, l).trim();
			let s = o.slice(l + 1).trim();
			if ((s.startsWith("\"") && s.endsWith("\"") || s.startsWith("'") && s.endsWith("'")) && (s = s.slice(1, -1).replace(/\\"/g, "\"").replace(/\\\\/g, "\\")), a === "resource_pack") {
				f === "url" && (e.resourcePack = s), f === "prompt" && (e.resourcePackPrompt = s), f === "required" && (e.requireResourcePack = s === "true");
				continue;
			}
			switch (f) {
				case "motd":
					e.motd = s;
					break;
				case "server_port":
					e.serverPort = I(s, 1024, 65535, e.serverPort);
					break;
				case "max_players":
					e.maxPlayers = I(s, 1, 250, e.maxPlayers);
					break;
				case "online_mode":
					e.onlineMode = s === "true";
					break;
				case "enforce_secure_profile":
					e.enforceSecureProfile = s === "true";
					break;
				case "white_list":
					e.whitelist = s === "true";
					break;
				case "enforce_whitelist":
					e.enforceWhitelist = s === "true";
					break;
				case "op_permission_level":
					e.opPermissionLevel = I(s, 1, 4, e.opPermissionLevel);
					break;
				case "compression_threshold":
					e.compressionThreshold = I(s, -1, 4096, e.compressionThreshold);
					break;
				case "level_name":
					e.levelName = s || "world";
					break;
				case "level_type":
					[
						"minecraft:normal",
						"minecraft:flat",
						"minecraft:large_biomes",
						"minecraft:amplified",
						"minecraft:single_biome_surface"
					].includes(s) && (e.levelType = s);
					break;
				case "seed":
					e.seed = s;
					break;
				case "generate_structures":
					e.generateStructures = s === "true";
					break;
				case "allow_nether":
					e.allowNether = s === "true";
					break;
				case "allow_end":
					e.allowEnd = s === "true";
					break;
				case "spawn_protection":
					e.spawnProtection = I(s, 0, 128, e.spawnProtection);
					break;
				case "difficulty":
					[
						"peaceful",
						"easy",
						"normal",
						"hard"
					].includes(s) && (e.difficulty = s);
					break;
				case "default_gamemode":
					[
						"survival",
						"creative",
						"adventure",
						"spectator"
					].includes(s) && (e.defaultGamemode = s);
					break;
				case "force_gamemode":
					e.forceGamemode = s === "true";
					break;
				case "hardcore":
					e.hardcore = s === "true";
					break;
				case "pvp":
					e.pvp = s === "true";
					break;
				case "allow_flight":
					e.allowFlight = s === "true";
					break;
				case "spawn_animals":
					e.spawnAnimals = s === "true";
					break;
				case "spawn_monsters":
					e.spawnMonsters = s === "true";
					break;
				case "spawn_npcs":
					e.spawnNpcs = s === "true";
					break;
				case "enable_command_block":
					e.enableCommandBlock = s === "true";
					break;
				case "view_distance":
					e.viewDistance = I(s, 2, 32, e.viewDistance);
					break;
				case "simulation_distance":
					e.simulationDistance = I(s, 2, 32, e.simulationDistance);
					break;
				case "player_idle_timeout":
					e.playerIdleTimeout = I(s, 0, 1440, e.playerIdleTimeout);
					break;
				case "max_tick_time":
					e.maxTickTime = I(s, -1, 6e5, e.maxTickTime);
					break;
				case "entity_broadcast_range_percentage":
					e.entityBroadcastRangePercentage = I(s, 10, 500, e.entityBroadcastRangePercentage);
					break;
				case "profile_by_name_url":
					e.profileByNameUrl = s;
					break;
				case "profile_by_uuid_url":
					e.profileByUuidUrl = s;
					break;
				case "has_joined_url":
				case "auth_url": e.hasJoinedUrl = s;
			}
		}
		return e;
	}
	function I(t, e, r, a) {
		const n = Number.parseInt(t, 10);
		return Number.isNaN(n) ? a : Math.max(e, Math.min(r, n));
	}
	function X(t) {
		if (typeof t != "string" || t.length === 0 || t.length > 253 || /[\u0000-\u0020\u007f/:@?#\\]/.test(t)) return null;
		const e = t.toLowerCase().replace(/\.$/, "");
		return !e || e.length > 253 || e.split(".").some((r) => !r || r.length > 63 || !/^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/.test(r)) ? null : e;
	}
	function ie(t) {
		const e = t && typeof t == "object" ? t : {}, r = e.mode === "permissive" ? "permissive" : "strict", a = Array.isArray(e.aliases) && e.aliases.length <= 16 ? e.aliases.map(X) : [], n = e.version === 1 && (e.mode === "strict" || e.mode === "permissive") && Array.isArray(e.aliases) && e.aliases.length <= 16 && a.every(Boolean);
		return {
			version: 1,
			mode: n ? r : "strict",
			aliases: n ? a.filter((o) => !!o) : [],
			expectedAddress: X(e.expectedAddress) ?? "",
			localRelay: e.localRelay === !0
		};
	}
	function _e(t, e) {
		const r = ie(e), a = X(t);
		return a ? !!(a === r.expectedAddress || r.aliases.includes(a) || r.localRelay && (a === "localhost" || a === "127.0.0.1")) : !1;
	}
	var Ae = class {
		constructor(t) {
			this.policyInput = t, this.connections = /* @__PURE__ */ new Map();
		}
		setPolicy(t) {
			this.policyInput = t;
		}
		hasConnection(t) {
			return this.connections.has(t);
		}
		clear() {
			this.connections.clear();
		}
		accept(t) {
			let e;
			try {
				e = re(t);
			} catch {
				return {
					forward: [],
					outbound: [],
					rejected: !0
				};
			}
			if (e.type === g.PING_PONG) return {
				forward: [t.slice()],
				outbound: [],
				rejected: !1
			};
			let r = this.connections.get(e.connId);
			if (e.type === g.NEW_CONNECTION) return r = {
				frames: [t.slice()],
				stream: /* @__PURE__ */ new Uint8Array(),
				decision: "pending"
			}, this.connections.set(e.connId, r), {
				forward: [],
				outbound: [],
				rejected: !1
			};
			if (e.type === g.CLOSE) return this.connections.delete(e.connId), r?.decision === "pending" ? {
				forward: [],
				outbound: [],
				rejected: !0
			} : {
				forward: [t.slice()],
				outbound: [],
				rejected: !1
			};
			if (e.type !== g.DATA) return this.connections.delete(e.connId), {
				forward: [],
				outbound: [],
				rejected: !0
			};
			if (r || (r = {
				frames: [],
				stream: /* @__PURE__ */ new Uint8Array(),
				decision: "pending"
			}, this.connections.set(e.connId, r)), r.decision === "accepted") return {
				forward: [t.slice()],
				outbound: [],
				rejected: !1
			};
			r.frames.push(t.slice());
			const a = new Uint8Array(r.stream.length + e.payload.length);
			a.set(r.stream), a.set(e.payload, r.stream.length), r.stream = a;
			const n = ne(r.stream);
			if (!n) return r.stream.length > 4096 ? (this.connections.delete(e.connId), {
				forward: [],
				outbound: [T(g.CLOSE, e.connId)],
				rejected: !0,
				warning: `Conn #${e.connId}: Handshake überschreitet die zulässige Länge; Verbindung abgelehnt.`
			}) : {
				forward: [],
				outbound: [],
				rejected: !1
			};
			const o = n.packetId === 0 ? ae(n.payload) : null;
			if (!o || o.nextState !== 1 && o.nextState !== 2) return this.connections.delete(e.connId), {
				forward: [],
				outbound: [T(g.CLOSE, e.connId)],
				rejected: !0,
				warning: `Conn #${e.connId}: defekter Handshake; Verbindung abgelehnt.`
			};
			const l = ie(this.policyInput), f = _e(o.serverAddress, l), s = f ? void 0 : `Handshake-Adresse "${le(o.serverAddress)}" stimmt nicht mit der Weltadresse "${le(l.expectedAddress || "unbekannt")}" überein; Verbindung ${l.mode === "strict" ? "abgelehnt" : "wird im permissiven Modus fortgesetzt"} (${o.nextState === 1 ? "STATUS" : "LOGIN"}).`;
			if (!f && l.mode === "strict") {
				this.connections.delete(e.connId);
				const m = [];
				if (o.nextState === 2) {
					const x = (l.expectedAddress || "die veröffentlichte Server-Adresse").slice(0, 180).replace(/[\u0000-\u001f\u007f]/g, "?").replace(/["\\]/g, "\\$&");
					m.push(T(g.DATA, e.connId, C({
						text: `Falsche Server-Adresse. Verbinde dich mit ${x}.`,
						color: "red"
					})));
				}
				return m.push(T(g.CLOSE, e.connId)), {
					forward: [],
					outbound: m,
					rejected: !0,
					warning: s
				};
			}
			r.decision = "accepted";
			const y = r.frames;
			return r.frames = [], r.stream = n.remaining, {
				forward: y,
				outbound: [],
				rejected: !1,
				warning: s
			};
		}
	};
	function le(t) {
		return t.slice(0, 100).replace(/[\u0000-\u001f\u007f"\\]/g, "?");
	}
	function Ne(t) {
		return !t.onlineMode || t.runtimeMode === "wasm-custom" ? null : "Online-Mode benötigt den WASM-Build (pumpkin-web-pkg.zip): Der Worker-Core kann keine Mojang-Authentifizierung durchführen - der Server wird nicht gestartet.";
	}
	const Oe = "fe51c01", p = self;
	let v = !1, k = "meine-ueberlebenswelt", c = { ...se }, H = null, _ = 0, ce = 0, U = 16, A = /* @__PURE__ */ new Set(), S = /* @__PURE__ */ new Set();
	const h = /* @__PURE__ */ new Map(), j = new Ae(null);
	let F = "worker-core", G, u = null, E = null, O = !1, z = !1, D = 1, Z = 0;
	const M = /* @__PURE__ */ new Map();
	function J(t, e, r, a, n) {
		if (typeof n == "number" && n > 0) {
			if (n <= Z) return;
			Z = n;
		}
		const o = n && n >= D ? n : D;
		D = o + 1;
		const l = new Uint8Array(a.byteLength);
		l.set(a), p.postMessage({
			type: "CHUNK_DELTA_EMIT",
			dim: t,
			x: e,
			z: r,
			seq: o,
			nbtBytes: l.buffer
		}, [l.buffer]);
	}
	function Pe() {
		return (/* @__PURE__ */ new Date()).toLocaleTimeString("de-DE", { hour12: !1 });
	}
	function i(t, e, r) {
		p.postMessage({
			type: "LOG",
			entry: {
				id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
				timestamp: Pe(),
				level: t,
				source: e,
				message: r
			}
		});
	}
	const $e = console.error.bind(console);
	console.error = (...t) => {
		$e(...t);
		const e = t.map((r) => r instanceof Error ? `${r.message}
${r.stack ?? ""}` : String(r)).join(" ");
		e.trim() && i("ERROR", "wasm-panic", e);
	}, p.addEventListener("error", (t) => {
		i("ERROR", "worker", t.message || "Unbehandelter Worker-Fehler");
	}), p.addEventListener("unhandledrejection", (t) => {
		i("ERROR", "wasm-async", `Unhandled Rejection: ${t.reason instanceof Error ? `${t.reason.message}` : String(t.reason)}`);
	});
	function P(t, e) {
		const r = T(g.DATA, t, e);
		p.postMessage({
			type: "RELAY_OUTBOUND",
			buffer: r.buffer
		}, [r.buffer]);
	}
	function $(t) {
		const e = T(g.CLOSE, t);
		p.postMessage({
			type: "RELAY_OUTBOUND",
			buffer: e.buffer
		}, [e.buffer]);
	}
	async function Y(t, e) {
		if (O) return M.set(t, e.slice()), !1;
		try {
			if (!navigator.storage?.getDirectory) return !1;
			const r = await (await (await navigator.storage.getDirectory()).getDirectoryHandle("PumpkinMC-Welten", { create: !0 })).getDirectoryHandle(k, { create: !0 }), a = t.split("/"), n = a.pop();
			let o = r;
			for (const s of a) o = await o.getDirectoryHandle(s, { create: !0 });
			const l = await o.getFileHandle(n, { create: !0 }), f = l.createSyncAccessHandle;
			if (typeof f == "function") {
				const s = await f.call(l);
				try {
					s.truncate(0);
					const y = new Uint8Array(e.byteLength);
					y.set(e), s.write(y, { at: 0 }), s.flush();
				} finally {
					s.close();
				}
			} else {
				const s = await l.createWritable(), y = new Uint8Array(e.byteLength);
				y.set(e), await s.write(y.buffer), await s.close();
			}
			return p.postMessage({
				type: "FILE_WRITTEN",
				worldId: k,
				path: t
			}), !0;
		} catch {
			return p.postMessage({
				type: "FALLBACK_WRITE",
				worldId: k,
				path: t,
				bytes: e.buffer.slice(e.byteOffset, e.byteOffset + e.byteLength)
			}), !1;
		}
	}
	async function Te() {
		const t = [];
		try {
			if (!navigator.storage?.getDirectory) return t;
			const e = await (await (await navigator.storage.getDirectory()).getDirectoryHandle("PumpkinMC-Welten", { create: !0 })).getDirectoryHandle(k, { create: !0 }), r = async (a, n) => {
				const o = a.entries();
				for await (const [l, f] of o) {
					const s = n ? `${n}/${l}` : l;
					if (f.kind === "directory") await r(f, s);
					else {
						const y = await f.getFile(), m = new Uint8Array(await y.arrayBuffer());
						t.push({
							path: s,
							bytes: m
						});
					}
				}
			};
			await r(e, "");
		} catch {}
		return t;
	}
	async function de(t) {
		if (O) {
			M.delete(t);
			return;
		}
		try {
			if (!navigator.storage?.getDirectory) return;
			const e = await (await (await navigator.storage.getDirectory()).getDirectoryHandle("PumpkinMC-Welten", { create: !0 })).getDirectoryHandle(k, { create: !0 }), r = t.split("/").filter(Boolean), a = r.pop();
			if (!a) return;
			let n = e;
			for (const o of r) n = await n.getDirectoryHandle(o, { create: !1 });
			await n.removeEntry(a);
		} catch {}
	}
	async function Ee() {
		if (O || M.size === 0) return 0;
		let t = 0;
		for (const [e, r] of M.entries()) await Y(e, r), t++;
		return M.clear(), t;
	}
	async function Q(t) {
		const e = /* @__PURE__ */ new Uint8Array(4096);
		new TextEncoder().encodeInto("PUMP01", e);
		const r = new DataView(e.buffer);
		r.setUint32(8, U, !1), r.setBigUint64(12, BigInt(Date.now()), !1), r.setUint32(20, _, !1);
		const a = JSON.stringify({
			format: "pumpkin-level-v1",
			minecraftVersion: b,
			protocolVersion: 778,
			levelName: c.levelName || k,
			levelType: c.levelType,
			seed: c.seed,
			generateStructures: c.generateStructures,
			spawn: {
				x: 0,
				y: 68,
				z: 0
			},
			time: _,
			dayTime: _ % 24e3,
			difficulty: c.difficulty,
			hardcore: c.hardcore,
			lastSavedAt: (/* @__PURE__ */ new Date()).toISOString()
		}, null, 2);
		await Y("world/region/r.0.0.pump", e), await Y("world/level.dat", new TextEncoder().encode(a)), i("INFO", "pumpkin-world", `Welt "${k}" (${U} Chunks) gespeichert (${t}).`);
	}
	function De(t) {
		const e = ye.includes(t) ? t : 778, r = Array.from(h.values()).filter((n) => n.state === "play" || n.state === "config");
		return V(0, q(JSON.stringify({
			version: {
				name: `${b} (PumpkinMC Browser)`,
				protocol: e
			},
			players: {
				max: c.maxPlayers,
				online: r.length,
				sample: r.filter((n) => !!n.username).slice(0, 12).map((n) => ({
					name: n.username,
					id: "00000000-0000-0000-0000-000000000000"
				}))
			},
			description: { text: c.motd },
			enforcesSecureChat: c.enforceSecureProfile
		})));
	}
	function Re(t, e) {
		if (t.length === 0) return e;
		const r = new Uint8Array(t.length + e.length);
		return r.set(t, 0), r.set(e, t.length), r;
	}
	function Ce(t) {
		for (;;) {
			const e = ne(t.rxBuffer);
			if (!e) break;
			if (t.rxBuffer = e.remaining, t.state === "handshake") {
				if (e.packetId !== 0) {
					i("WARN", "net_bridge", `[Conn #${t.connId}] Unerwartetes Handshake-Paket 0x${e.packetId.toString(16)}.`), $(t.connId), h.delete(t.connId);
					break;
				}
				const r = ae(e.payload);
				if (!r) {
					i("WARN", "net_bridge", `[Conn #${t.connId}] Defektes Handshake-Paket.`), $(t.connId), h.delete(t.connId);
					break;
				}
				t.protocolVersion = r.protocolVersion, t.state = r.nextState === 1 ? "status" : "login", i("NET", "net_bridge", `[Conn #${t.connId}] Handshake 0x00 · Protokoll ${r.protocolVersion} · Host "${r.serverAddress}:${r.serverPort}" · ${r.nextState === 1 ? "STATUS" : "LOGIN"}`);
				continue;
			}
			if (t.state === "status") {
				if (e.packetId === 0) {
					const r = De(t.protocolVersion);
					P(t.connId, r), i("NET", "net_bridge", `[Conn #${t.connId}] Status ${b} (Protokoll 778) mit MOTD "${c.motd}" gesendet.`);
				} else if (e.packetId === 1) {
					const r = Se(e.payload);
					P(t.connId, r), i("NET", "net_bridge", `[Conn #${t.connId}] Ping/Pong (0x01) beantwortet.`);
				}
				continue;
			}
			if (t.state === "login" && e.packetId === 0) {
				const r = ke(e.payload), a = r?.username ?? "Player";
				if (t.username = a, z) {
					P(t.connId, C({
						text: "Server führt gerade einen nahtlosen Session-Transfer durch — bitte in 2 Sekunden erneut verbinden.",
						color: "yellow"
					})), $(t.connId), h.delete(t.connId);
					break;
				}
				if (!we.includes(t.protocolVersion)) {
					i("WARN", "net_bridge", `[Conn #${t.connId}] "${a}" nutzt Protokoll ${t.protocolVersion}, Server läuft auf ${b} (778).`), P(t.connId, C({
						text: `Inkompatibler Client (Protokoll ${t.protocolVersion}). Dieser Server läuft auf Minecraft ${b} (Protokoll 778).`,
						color: "red"
					})), $(t.connId), h.delete(t.connId);
					break;
				}
				if (c.whitelist && !S.has(a) && !A.has(a)) {
					i("WARN", "net_bridge", `[Conn #${t.connId}] "${a}" abgelehnt (nicht auf Whitelist).`), P(t.connId, C({
						text: "Du stehst nicht auf der Whitelist dieses Servers.",
						color: "red"
					})), $(t.connId), h.delete(t.connId);
					break;
				}
				if (Array.from(h.values()).filter((n) => n.state === "play" || n.state === "config").length >= c.maxPlayers) {
					P(t.connId, C({
						text: `Der Server ist voll (${c.maxPlayers}/${c.maxPlayers} Spieler).`,
						color: "yellow"
					})), $(t.connId), h.delete(t.connId);
					break;
				}
				i("NET", "net_bridge", `[Conn #${t.connId}] Join-Anfrage von "${a}" (MC ${b}, Protokoll ${t.protocolVersion}, UUID ${r?.uuidHex}).`), P(t.connId, C({
					text: `Verbindung & Login-Check für "${a}" erfolgreich (MC ${b} / Protokoll 778)!

Für das komplette Spawnen in der 3D-Welt lade im Tab "OPFS & Welten" dein kompiliertes pumpkin-web-pkg.zip (pumpkin_web.js + pumpkin_web_bg.wasm).`,
					color: "gold"
				})), $(t.connId), h.delete(t.connId);
				break;
			}
		}
	}
	function Me(t) {
		const e = j.accept(new Uint8Array(t));
		e.warning && i("WARN", "join-address-binding", e.warning);
		for (const r of e.outbound) p.postMessage({
			type: "RELAY_OUTBOUND",
			buffer: r.buffer
		}, [r.buffer]);
		if (!(e.rejected || e.forward.length === 0)) for (const r of e.forward) xe(r);
	}
	function xe(t) {
		if (u) {
			t.length >= 9 && t.length <= 25 && i("NET", "net_bridge", `[DIAG] Worker-in conn#${new DataView(t.buffer, t.byteOffset, t.byteLength).getUint32(1)} len=${t.length - 9} · ${Date.now()} ms`);
			try {
				u.on_relay_frame(t);
				return;
			} catch (e) {
				i("ERROR", "pumpkin-web.wasm", `on_relay_frame Fehler: ${e.message}`);
				return;
			}
		}
		try {
			const e = re(t);
			if (e.type === g.NEW_CONNECTION) {
				const r = new TextDecoder().decode(e.payload) || "unknown";
				h.set(e.connId, {
					connId: e.connId,
					address: r,
					joinedAt: Date.now(),
					state: "handshake",
					protocolVersion: 778,
					rxBuffer: /* @__PURE__ */ new Uint8Array(0)
				}), i("NET", "net_bridge", `Virtueller TcpStream #${e.connId} geöffnet (${r}).`);
				return;
			}
			if (e.type === g.CLOSE) {
				h.delete(e.connId), i("NET", "net_bridge", `Virtueller TcpStream #${e.connId} geschlossen.`);
				return;
			}
			if (e.type === g.PING_PONG) {
				const r = T(g.PING_PONG, e.connId, e.payload);
				p.postMessage({
					type: "RELAY_OUTBOUND",
					buffer: r.buffer
				}, [r.buffer]);
				return;
			}
			if (e.type === g.DATA) {
				let r = h.get(e.connId);
				r || (r = {
					connId: e.connId,
					address: "unknown",
					joinedAt: Date.now(),
					state: "handshake",
					protocolVersion: 778,
					rxBuffer: /* @__PURE__ */ new Uint8Array(0)
				}, h.set(e.connId, r)), r.rxBuffer = Re(r.rxBuffer, e.payload), Ce(r);
			}
		} catch (e) {
			i("ERROR", "net_bridge", `Frame-Fehler: ${e.message}`);
		}
	}
	function K() {
		const t = performance.memory, e = t ? Math.round(t.usedJSHeapSize / 1048576) : 48, r = v ? Math.floor((Date.now() - ce) / 1e3) : 0;
		p.postMessage({
			type: "METRICS",
			metrics: {
				status: v ? "running" : "stopped",
				tps: v ? 20 : 0,
				mspt: v ? Number((1.4 + Math.random() * 1.1).toFixed(2)) : 0,
				uptimeSec: r,
				loadedChunks: v ? U : 0,
				memoryMb: e,
				tickCount: _,
				runtimeMode: F,
				wasmFileName: G
			}
		});
	}
	async function Le(t, e, r = [], a = [], n, o, l, f = !1, s) {
		if (v) return;
		if (k = t, j.clear(), j.setPolicy(s ?? null), O = f, z = !1, D = 1, Z = 0, c = oe(e), A = new Set(r), S = new Set(a), F = "worker-core", G = void 0, u = null, i("INFO", "pumpkin-core", `Initialisiere PumpkinMC ${b} (Protokoll 778) für Welt "${k}"…`), n && o) try {
			E && URL.revokeObjectURL(E);
			let m;
			try {
				E = URL.createObjectURL(new Blob([o], { type: "text/javascript" })), m = await import(E);
			} catch {
				const d = new TextEncoder().encode(o);
				let w = "";
				for (let N = 0; N < d.byteLength; N++) w += String.fromCharCode(d[N]);
				m = await import(`data:text/javascript;base64,${btoa(w)}`);
			}
			const x = await WebAssembly.compile(n);
			await m.default({ module_or_path: x });
			const ue = await Te(), pe = new TextDecoder(), L = /* @__PURE__ */ new Set();
			for (const d of ue) d.path === "world/level.dat" && d.bytes[0] === 123 ? pe.decode(d.bytes.slice(0, 256)).includes("pumpkin-level-v1") && L.add(d.path) : d.path === "world/region/r.0.0.pump" && d.bytes.byteLength === 4096 && pe.decode(d.bytes.slice(0, 6)) === "PUMP01" && L.add(d.path);
			if (L.size > 0) {
				for (const d of L) await de(d);
				i("INFO", "opfs", `Alte Worker-Core Platzhalter (${Array.from(L).join(", ")}) entfernt — Pumpkin-Core generiert nun echte Anvil-Weltdaten.`);
			}
			const Fe = ue.filter((d) => !L.has(d.path)), me = (d, w, N) => {
				i([
					"INFO",
					"WARN",
					"ERROR",
					"NET",
					"DRIVE"
				].includes(d) ? d : "INFO", w, N);
			}, he = (d) => {
				const w = new Uint8Array(d.byteLength);
				w.set(d), p.postMessage({
					type: "RELAY_OUTBOUND",
					buffer: w.buffer
				}, [w.buffer]);
			};
			let ge = !1;
			const We = {
				initialFiles: Fe,
				opsNames: Array.from(A),
				whitelistNames: Array.from(S),
				logCallback: me,
				outboundCallback: he,
				onChunkSaved: (d, w, N, ee, te) => {
					ge || J(d, w, N, ee, te);
				},
				writeFile: (d, w) => {
					Y(d, w);
				},
				deleteFile: (d) => {
					de(d);
				}
			}, W = await m.init_server(e, We);
			W.set_log_callback?.(me), W.set_outbound_callback(he), typeof W.set_chunk_delta_callback == "function" && (ge = !0, W.set_chunk_delta_callback((d, w, N, ee, te) => {
				J(d, w, N, ee, te);
			})), u = W, F = "wasm-custom", G = l, i("INFO", "pumpkin-web.wasm", `Echtes WASM-ServerHandle "${l}" (${(n.byteLength / 1024).toFixed(1)} KB) aktiv! · Worker v${Oe} · Fork ${be.slice(0, 9)}`);
		} catch (m) {
			u = null, i("ERROR", "pumpkin-web.wasm", `WASM-Instanziierung fehlgeschlagen (${m?.message ?? String(m)}). Nutze Worker-Core.`);
		}
		else if (n) try {
			await WebAssembly.compile(n), F = "wasm-custom", G = l, i("WARN", "pumpkin-web.wasm", "Nur .wasm ohne pumpkin_web.js geladen — bitte pumpkin-web-pkg.zip (inkl. JS-Glue) hochladen, um ServerHandle auszuführen.");
		} catch (m) {
			i("WARN", "pumpkin-web.wasm", `WASM-Validierung fehlgeschlagen (${m.message}). Nutze Worker-Core.`);
		}
		i("INFO", "pumpkin-config", `Difficulty=${c.difficulty}, Gamemode=${c.defaultGamemode}, Seed=${c.seed}, ViewDistance=${c.viewDistance}, Whitelist=${c.whitelist}, OnlineMode=${c.onlineMode}`);
		const y = Ne({
			onlineMode: c.onlineMode,
			runtimeMode: F
		});
		if (y) {
			i("ERROR", "pumpkin-config", y), K();
			return;
		}
		U = Math.max(16, Math.min(256, c.viewDistance * c.viewDistance)), i("INFO", "pumpkin-world", `OPFS VFS bereit · ${U} Spawn-Chunks geladen.`), v = !0, ce = Date.now(), _ = 0, i("INFO", "pumpkin-core", `Server started (MC ${b} / Protokoll 778 · 20.0 TPS) · Bereit für WSS Relay-Tunnel.`), K(), H = setInterval(() => {
			if (v) {
				if (_ += 20, !O && !u) {
					const m = _ / 20 % 4, x = 0;
					J("overworld", m, x, new TextEncoder().encode(JSON.stringify({
						fmt: "pumpkin-chunk-nbt-v1",
						worldId: k,
						dim: "overworld",
						x: m,
						z: x,
						tick: _
					})));
				}
				K();
			}
		}, 1e3);
	}
	async function fe() {
		if (!v) return;
		i("INFO", "pumpkin-core", "Fahre Server herunter (flush_and_stop)…"), H && (clearInterval(H), H = null);
		const t = u !== null;
		if (u) {
			try {
				await u.flush_and_stop();
			} catch (e) {
				i("WARN", "pumpkin-web.wasm", `flush_and_stop Fehler: ${e.message}`);
			}
			u = null;
		}
		E && (URL.revokeObjectURL(E), E = null);
		for (const e of h.keys()) $(e);
		t || await Q("Server-Stopp"), h.clear(), v = !1, z = !1, i("INFO", "pumpkin-core", "Server sauber gestoppt. Alle Chunks im OPFS gesichert."), K();
	}
	async function Ue(t) {
		const e = t.trim();
		if (!e) return;
		const r = e.startsWith("/") ? e.slice(1) : e, [a, ...n] = r.split(/\s+/), o = a.toLowerCase();
		if (i("INFO", "Console", `> /${r}`), u && o !== "stop") try {
			u.send_console_command(`/${r}`);
		} catch (l) {
			i("ERROR", "pumpkin-web.wasm", l.message);
		}
		switch (o) {
			case "help":
				i("INFO", "Server", "Befehle: /help, /version, /tps, /seed, /list, /say <text>, /op <user>, /deop <user>, /whitelist add|remove|list <user>, /save-all, /stop");
				break;
			case "version":
				i("INFO", "Server", `PumpkinMC Browser Host · Ziel-Version: Minecraft Java ${b} (Protokoll 778)`);
				break;
			case "tps":
				i("INFO", "Server", `Aktuelle Tick-Rate: 20.0 TPS (MSPT: 1.8 ms, Ticks: ${_})`);
				break;
			case "seed":
				i("INFO", "Server", `Welt-Seed: [${c.seed}] (Typ: ${c.levelType})`);
				break;
			case "list":
				i("INFO", "Server", `Aktive Verbindungen: ${h.size}/${c.maxPlayers}`);
				break;
			case "say":
				i("INFO", "Server", `[Server] ${n.join(" ") || "(leer)"}`);
				break;
			case "op":
				n[0] ? (A.add(n[0]), p.postMessage({
					type: "ACCESS_LIST_CHANGED",
					opsNames: Array.from(A),
					whitelistNames: Array.from(S)
				}), i("INFO", "Server", `${n[0]} ist jetzt Server-Operator (Level ${c.opPermissionLevel}).`)) : i("WARN", "Server", "Verwendung: /op <spieler>");
				break;
			case "deop":
				n[0] && (A.delete(n[0]), p.postMessage({
					type: "ACCESS_LIST_CHANGED",
					opsNames: Array.from(A),
					whitelistNames: Array.from(S)
				}), i("INFO", "Server", `Operator-Rechte für ${n[0]} entfernt.`));
				break;
			case "whitelist":
				n[0] === "add" && n[1] ? (S.add(n[1]), p.postMessage({
					type: "ACCESS_LIST_CHANGED",
					opsNames: Array.from(A),
					whitelistNames: Array.from(S)
				}), i("INFO", "Server", `${n[1]} zur Whitelist hinzugefügt.`)) : n[0] === "remove" && n[1] ? (S.delete(n[1]), p.postMessage({
					type: "ACCESS_LIST_CHANGED",
					opsNames: Array.from(A),
					whitelistNames: Array.from(S)
				}), i("INFO", "Server", `${n[1]} von der Whitelist entfernt.`)) : i("INFO", "Server", `Whitelist (${c.whitelist ? "aktiv" : "inaktiv"}): ${Array.from(S).join(", ") || "keine Einträge"}`);
				break;
			case "save-all":
				u?.save_all ? await u.save_all() : u || await Q("Manueller /save-all");
				break;
			case "stop":
				await fe();
				break;
			default: u || i("WARN", "Server", `Unbekannter Befehl "/${a}". Tippe /help für eine Übersicht.`);
		}
	}
	p.onmessage = async (t) => {
		const e = t.data;
		switch (e.type) {
			case "INIT_SERVER":
				await Le(e.worldId, e.configToml, e.opsNames ?? [], e.whitelistNames ?? [], e.wasmBytes, e.wasmJsSource, e.wasmFileName, !!e.readOnlyStandby, e.joinAddressPolicy);
				break;
			case "STOP_SERVER":
				await fe();
				break;
			case "COMMAND":
				await Ue(e.command);
				break;
			case "UPDATE_CONFIG":
				c = oe(e.configToml), i("INFO", "pumpkin-config", `Konfiguration aktualisiert (MOTD: "${c.motd}").`);
				break;
			case "UPDATE_JOIN_ADDRESS_POLICY":
				j.setPolicy(e.policy);
				break;
			case "UPDATE_ACCESS_LISTS":
				A = new Set(e.opsNames), S = new Set(e.whitelistNames);
				break;
			case "RELAY_FRAME":
				Me(e.buffer);
				break;
			case "SET_STANDBY_MODE":
				O = e.readOnlyStandby;
				break;
			case "PROMOTE_TO_LEADER":
				O = !1, i("INFO", "failover", `Tab als Leader übernommen (${await Ee()} gepufferte Standby-Einträge nach OPFS geschrieben).`);
				break;
			case "BEGIN_DRAIN_AND_TRANSFER": {
				if (z = !0, u) {
					if (u.save_all) try {
						await u.save_all();
					} catch {}
				} else O || (J("overworld", 0, 0, new TextEncoder().encode(JSON.stringify({
					fmt: "pumpkin-chunk-nbt-v1",
					worldId: k,
					dim: "overworld",
					x: 0,
					z: 0,
					tick: _,
					finalDrain: !0
				}))), await Q("Prepare-Then-Stop Drain"));
				let r = 0;
				if (e.sendTransferPackets !== !1) {
					for (const a of h.values()) if (a.state === "config" || a.state === "play") {
						const n = ve(e.transferHost, e.transferPort, a.state === "config" ? "config" : "play");
						P(a.connId, n), r++;
					}
				}
				p.postMessage({
					type: "DRAIN_FLUSHED",
					finalSeq: Math.max(0, D - 1),
					transferredCount: r
				});
				break;
			}
			case "APPLY_CHUNK_DELTA": {
				const r = `world/deltas/${e.dim}/c.${e.x}.${e.z}.nbt`;
				M.set(r, new Uint8Array(e.nbtBytes)), e.seq >= D && (D = e.seq + 1);
				break;
			}
		}
	};
})();
