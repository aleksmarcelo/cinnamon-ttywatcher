const Applet = imports.ui.applet;
const Lang = imports.lang;
const GLib = imports.gi.GLib;
const Mainloop = imports.mainloop;

function TTYApplet(metadata, orientation, panelHeight, instanceId) {
    this._init(metadata, orientation, panelHeight, instanceId);
}

TTYApplet.prototype = {
    __proto__: Applet.TextApplet.prototype,

    _init: function(metadata, orientation, panelHeight, instanceId) {
        Applet.TextApplet.prototype._init.call(this, orientation, panelHeight, instanceId);

        this.set_applet_label("Scanning...");
        this.set_applet_tooltip("Monitoring TTY devices (ACM/USB/ST-Link)");

        this._updateTimeoutId = null;
        this._lastStatus = "";
        this._scanInterval = 2; // Scan interval in seconds

        try {
            this._startLoop();
            global.log("TTY Watcher started successfully.");
        } catch (e) {
            global.logError("Error starting TTY Watcher: " + e);
            this.set_applet_label("Error");
        }
    },

    _startLoop: function() {
        const refresh = Lang.bind(this, function() {
            try {
                let currentStatus = this._getTTYStatus();
                
                // Only update label if changed
                if (currentStatus !== this._lastStatus) {
                    this.set_applet_label(currentStatus);
                    this._lastStatus = currentStatus;
                    
                    // Log detected changes
                    if (currentStatus === "TTY∅") {
                        global.log("TTY Watcher: No TTY devices detected");
                    } else {
                        global.log("TTY Watcher: Devices detected - " + currentStatus);
                    }
                }
                
                // Update tooltip with detailed info
                this._updateTooltip(currentStatus);
                
            } catch (e) {
                global.logError("Erro ao atualizar TTYs: " + e);
                this.set_applet_label("Erro");
            }

            // Reagendar a função após o intervalo definido
            this._updateTimeoutId = Mainloop.timeout_add_seconds(this._scanInterval, refresh);
            return false;
        });

        // Iniciar primeira execução
        refresh();
    },

    _getTTYStatus: function() {
        try {
            // Search for TTY devices including ST-Link
            let [ok, out, err, exitStatus] = GLib.spawn_command_line_sync(
                "sh -c 'ls /dev/ttyACM* /dev/ttyUSB* /dev/stlinkv2_* 2>/dev/null || true'"
            );
            
            let output = "";
            if (ok && out) {
                // Fix ByteArray.toString() issue for compatibility
                if (out instanceof Uint8Array) {
                    output = imports.byteArray.toString(out).trim();
                } else {
                    output = out.toString().trim();
                }
            }

            // If nothing found, try with find
            if (!output || output.length === 0) {
                [ok, out, err, exitStatus] = GLib.spawn_command_line_sync(
                    "sh -c 'find /dev -maxdepth 1 -name \"ttyACM*\" -o -name \"ttyUSB*\" -o -name \"stlinkv2_*\" 2>/dev/null | sort || true'"
                );
                
                if (ok && out) {
                    // Fix ByteArray.toString() issue
                    if (out instanceof Uint8Array) {
                        output = imports.byteArray.toString(out).trim();
                    } else {
                        output = out.toString().trim();
                    }
                }
            }

            if (!output || output.length === 0) {
                return "TTY∅"; // Empty set symbol
            }

            let acms = [];
            let usbs = [];
            let stlinks = [];

            output.split("\n").forEach(Lang.bind(this, function(line) {
                if (line.trim() === "") return;
                
                let fullPath = line.trim();
                let name = fullPath.split("/").pop();
                
                if (name.indexOf("ttyACM") === 0) {
                    let num = name.replace("ttyACM", "");
                    acms.push(num);
                } else if (name.indexOf("ttyUSB") === 0) {
                    let num = name.replace("ttyUSB", "");
                    usbs.push(num);
                } else if (name.indexOf("stlinkv2_") === 0) {
                    let num = name.replace("stlinkv2_", "");
                    stlinks.push(num);
                }
            }));

            let result = [];
            if (acms.length > 0) {
                acms.sort(function(a, b) { return parseInt(a) - parseInt(b); });
                result.push("ACM(" + acms.join(",") + ")");
            }
            if (usbs.length > 0) {
                usbs.sort(function(a, b) { return parseInt(a) - parseInt(b); });
                result.push("USB(" + usbs.join(",") + ")");
            }
            if (stlinks.length > 0) {
                stlinks.sort(function(a, b) { return parseInt(a) - parseInt(b); });
                result.push("ST(" + stlinks.join(",") + ")");
            }

            return result.length > 0 ? result.join(" ") : "TTY∅";
            
        } catch (e) {
            global.logError("TTY Watcher Error: " + e);
            return "Error";
        }
    },

    _updateTooltip: function(status) {
        let tooltip = "TTY Device Monitor\n";

        
        this.set_applet_tooltip(tooltip);
    },

    on_applet_removed_from_panel: function() {
        if (this._updateTimeoutId !== null) {
            Mainloop.source_remove(this._updateTimeoutId);
            this._updateTimeoutId = null;
            global.log("TTY Watcher stopped.");
        }
    }
};

function main(metadata, orientation, panelHeight, instanceId) {
    return new TTYApplet(metadata, orientation, panelHeight, instanceId);
}
