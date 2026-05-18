sap.ui.define([
    "shopfloor/portal/controller/BaseController",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/ui/model/Sorter",
    "sap/m/ViewSettingsDialog",
    "sap/m/ViewSettingsItem",
    "sap/m/MessageToast",
    "sap/m/MessageBox"
], function (BaseController, Filter, FilterOperator, Sorter, ViewSettingsDialog, ViewSettingsItem, MessageToast, MessageBox) {
    "use strict";

    return BaseController.extend("shopfloor.portal.controller.ProductionOrders", {

        formatter: {
            /**
             * Calculate duration in days between Gstrp (start) and Gltrp (finish)
             * Returns e.g. "Same Day", "3 Days", "14 Days"
             */
            calcDuration: function (dStart, dFinish) {
                if (!dStart || !dFinish) {
                    return "—";
                }
                var oStart  = new Date(dStart);
                var oFinish = new Date(dFinish);
                var nDiff   = Math.round((oFinish - oStart) / (1000 * 60 * 60 * 24));

                if (nDiff === 0) {
                    return "Same Day";
                } else if (nDiff === 1) {
                    return "1 Day";
                } else {
                    return nDiff + " Days";
                }
            },

            /**
             * Color the duration badge:
             * Same Day → None (grey)
             * 1-7 days  → Success (green)
             * 8-30 days → Warning (orange)
             * >30 days  → Error (red)
             */
            durationState: function (dStart, dFinish) {
                if (!dStart || !dFinish) {
                    return "None";
                }
                var nDiff = Math.round((new Date(dFinish) - new Date(dStart)) / (1000 * 60 * 60 * 24));
                if (nDiff === 0)        return "None";
                if (nDiff <= 7)         return "Success";
                if (nDiff <= 30)        return "Warning";
                return "Error";
            },

            durationIcon: function (dStart, dFinish) {
                if (!dStart || !dFinish) return "";
                var nDiff = Math.round((new Date(dFinish) - new Date(dStart)) / (1000 * 60 * 60 * 24));
                if (nDiff === 0) return "sap-icon://status-inactive"; // Grey dot
                if (nDiff <= 7)  return "sap-icon://status-completed"; // Green dot
                if (nDiff <= 30) return "sap-icon://status-in-process"; // Orange dot
                return "sap-icon://status-error"; // Red dot
            }
        },

        onInit: function () {
            this._aSorters = [];
        },

        /**
         * Search across Aufnr (order number) and Matnr (material)
         */
        onSearch: function (oEvent) {
            var sQuery   = oEvent.getSource().getValue().trim();
            var aFilters = [];

            if (sQuery.length > 0) {
                aFilters.push(new Filter({
                    filters: [
                        new Filter("Aufnr", FilterOperator.Contains, sQuery),
                        new Filter("Matnr", FilterOperator.Contains, sQuery)
                    ],
                    and: false
                }));
            }

            var oBinding = this.byId("productionOrdersTable").getBinding("items");
            if (oBinding) {
                oBinding.filter(aFilters, "Application");
            }
        },

        /**
         * Sort dialog — by Aufnr, Matnr, Psmng (qty), Gstrp (start), Gltrp (finish)
         */
        onSort: function () {
            if (!this._oSortDialog) {
                this._oSortDialog = new ViewSettingsDialog({
                    title: "Sort Production Orders",
                    confirm: this.onSortConfirm.bind(this),
                    sortItems: [
                        new ViewSettingsItem({ text: "Order No",         key: "Aufnr",  selected: true }),
                        new ViewSettingsItem({ text: "Material",         key: "Matnr" }),
                        new ViewSettingsItem({ text: "Quantity",         key: "Psmng" }),
                        new ViewSettingsItem({ text: "Scheduled Start",  key: "Gstrp" }),
                        new ViewSettingsItem({ text: "Scheduled Finish", key: "Gltrp" })
                    ]
                });
                this.getView().addDependent(this._oSortDialog);
            }
            this._oSortDialog.open();
        },

        onSortConfirm: function (oEvent) {
            var mParams  = oEvent.getParameters();
            var sKey     = mParams.sortItem.getKey();
            var bDesc    = mParams.sortDescending;
            var oBinding = this.byId("productionOrdersTable").getBinding("items");

            this._aSorters = [new Sorter(sKey, bDesc)];
            if (oBinding) {
                oBinding.sort(this._aSorters);
            }
        },

        /**
         * Row press — show production order detail popup
         */
        onItemPress: function (oEvent) {
            var oContext = oEvent.getSource().getBindingContext();
            if (!oContext) { return; }

            var oData   = oContext.getObject();
            var nDiff   = Math.round((new Date(oData.Gltrp) - new Date(oData.Gstrp)) / (1000 * 60 * 60 * 24));
            var sDur    = nDiff === 0 ? "Same Day" : nDiff + " Day(s)";

            var sMsg = [
                "Production Order : " + oData.Aufnr,
                "Material         : " + oData.Matnr,
                "Order Quantity    : " + oData.Psmng + " " + oData.Meins,
                "Scheduled Start   : " + (oData.Gstrp ? new Date(oData.Gstrp).toDateString() : "—"),
                "Scheduled Finish  : " + (oData.Gltrp ? new Date(oData.Gltrp).toDateString() : "—"),
                "Duration          : " + sDur
            ].join("\n");

            MessageBox.information(sMsg, { title: "Production Order – " + oData.Aufnr });
        },

        onExportExcel: function () {
            MessageToast.show("Export to Excel — requires sap.ui.export library.");
        },

        onNavBack: function () {
            this.getRouter().navTo("Dashboard", {}, true);
        }
    });
});
