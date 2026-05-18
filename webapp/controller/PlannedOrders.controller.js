sap.ui.define([
    "shopfloor/portal/controller/BaseController",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/ui/model/Sorter",
    "sap/m/ViewSettingsDialog",
    "sap/m/ViewSettingsItem",
    "sap/m/ViewSettingsFilterItem",
    "sap/m/MessageToast",
    "sap/m/MessageBox"
], function (BaseController, Filter, FilterOperator, Sorter, ViewSettingsDialog, ViewSettingsItem, ViewSettingsFilterItem, MessageToast, MessageBox) {
    "use strict";

    return BaseController.extend("shopfloor.portal.controller.PlannedOrders", {

        formatter: {
            /**
             * Maps Paart (order type) to an ObjectStatus state
             * LA = Manufacturing order (Good)
             * NB = Purchase requisition (Warning)
             * KD = Customer (Information)
             * VP = Planned independent requirement (None)
             */
            orderTypeState: function (sPaart) {
                switch (sPaart) {
                    case "LA": return "Success";
                    case "NB": return "Warning";
                    case "KD": return "Information";
                    case "VP": return "None";
                    default:   return "None";
                }
            },

            /**
             * Maps Beskz (procurement type) to readable label
             * E = In-house production
             * F = External procurement
             */
            procurementText: function (sBeskz) {
                switch (sBeskz) {
                    case "E": return "In-House (E)";
                    case "F": return "External (F)";
                    default:  return sBeskz || "—";
                }
            },

            procurementIcon: function (sBeskz) {
                switch (sBeskz) {
                    case "E": return "sap-icon://factory";
                    case "F": return "sap-icon://shipping-status";
                    default:  return "sap-icon://question-mark";
                }
            },

            procurementState: function (sBeskz) {
                switch (sBeskz) {
                    case "E": return "Success";
                    case "F": return "Warning";
                    default:  return "None";
                }
            }
        },

        onInit: function () {
            // Store current sorters and filters state
            this._aSorters = [];
            this._aFilters = [];
        },

        /**
         * Search across Plnum (order number) and Matnr (material)
         */
        onSearch: function (oEvent) {
            var sQuery = oEvent.getSource().getValue().trim();
            var aFilters = [];

            if (sQuery.length > 0) {
                // OR filter across order number and material
                aFilters.push(new Filter({
                    filters: [
                        new Filter("Plnum", FilterOperator.Contains, sQuery),
                        new Filter("Matnr", FilterOperator.Contains, sQuery)
                    ],
                    and: false
                }));
            }

            // Combine with any active dialog filters
            var oCombined = aFilters.length > 0
                ? new Filter({ filters: aFilters.concat(this._aFilters), and: true })
                : new Filter({ filters: this._aFilters, and: true });

            var oBinding = this.byId("plannedOrdersTable").getBinding("items");
            if (oBinding) {
                oBinding.filter(aFilters.length > 0 ? aFilters : this._aFilters, "Application");
            }
        },

        /**
         * Sort dialog — sort by Plnum, Gsmng (qty), Psttr (start date), Pedtr (end date)
         */
        onSort: function () {
            if (!this._oSortDialog) {
                this._oSortDialog = new ViewSettingsDialog({
                    title: "Sort Planned Orders",
                    confirm: this.onSortConfirm.bind(this),
                    sortItems: [
                        new ViewSettingsItem({ text: "Planned Order No", key: "Plnum", selected: true }),
                        new ViewSettingsItem({ text: "Material",         key: "Matnr" }),
                        new ViewSettingsItem({ text: "Quantity",         key: "Gsmng" }),
                        new ViewSettingsItem({ text: "Start Date",       key: "Psttr" }),
                        new ViewSettingsItem({ text: "End Date",         key: "Pedtr" }),
                        new ViewSettingsItem({ text: "Plant",            key: "Plwrk" })
                    ]
                });
                this.getView().addDependent(this._oSortDialog);
            }
            this._oSortDialog.open();
        },

        onSortConfirm: function (oEvent) {
            var mParams   = oEvent.getParameters();
            var sKey      = mParams.sortItem.getKey();
            var bDesc     = mParams.sortDescending;
            var oBinding  = this.byId("plannedOrdersTable").getBinding("items");

            this._aSorters = [new Sorter(sKey, bDesc)];
            if (oBinding) {
                oBinding.sort(this._aSorters);
            }
        },

        /**
         * Filter dialog — filter by Order Type (Paart) and Procurement Type (Beskz)
         */
        onFilter: function () {
            if (!this._oFilterDialog) {
                this._oFilterDialog = new ViewSettingsDialog({
                    title: "Filter Planned Orders",
                    confirm: this.onFilterConfirm.bind(this),
                    reset: this.onFilterReset.bind(this),
                    filterItems: [
                        new ViewSettingsFilterItem({
                            text: "Order Type",
                            key: "Paart",
                            items: [
                                new ViewSettingsItem({ text: "LA – Manufacturing",    key: "LA" }),
                                new ViewSettingsItem({ text: "NB – Purchase Req.",    key: "NB" }),
                                new ViewSettingsItem({ text: "KD – Customer Order",   key: "KD" }),
                                new ViewSettingsItem({ text: "VP – Planned Indep.",   key: "VP" })
                            ]
                        }),
                        new ViewSettingsFilterItem({
                            text: "Procurement Type",
                            key: "Beskz",
                            items: [
                                new ViewSettingsItem({ text: "E – In-House Production", key: "E" }),
                                new ViewSettingsItem({ text: "F – External Procurement", key: "F" })
                            ]
                        })
                    ]
                });
                this.getView().addDependent(this._oFilterDialog);
            }
            this._oFilterDialog.open();
        },

        onFilterConfirm: function (oEvent) {
            var mParams  = oEvent.getParameters();
            var oBinding = this.byId("plannedOrdersTable").getBinding("items");
            var aFilters = [];

            mParams.filterItems.forEach(function (oItem) {
                var sField = oItem.getParent().getKey();
                var sValue = oItem.getKey();
                aFilters.push(new Filter(sField, FilterOperator.EQ, sValue));
            });

            this._aFilters = aFilters;
            if (oBinding) {
                oBinding.filter(aFilters, "Application");
            }
        },

        onFilterReset: function () {
            this._aFilters = [];
            var oBinding = this.byId("plannedOrdersTable").getBinding("items");
            if (oBinding) {
                oBinding.filter([], "Application");
            }
        },

        /**
         * Row press — show order detail popup
         */
        onItemPress: function (oEvent) {
            var oItem    = oEvent.getSource();
            var oContext = oItem.getBindingContext();

            if (!oContext) {
                return;
            }

            var oData = oContext.getObject();
            var sMsg = [
                "Planned Order : " + oData.Plnum,
                "Material      : " + oData.Matnr,
                "Quantity      : " + oData.Gsmng + " " + oData.Meins,
                "Plant         : " + oData.Plwrk,
                "MRP Ctrl      : " + oData.Dispo,
                "Order Type    : " + oData.Paart,
                "Procurement   : " + oData.Beskz
            ].join("\n");

            MessageBox.information(sMsg, { title: "Order Details – " + oData.Plnum });
        },

        /**
         * Export placeholder
         */
        onExportExcel: function () {
            MessageToast.show("Export to Excel — requires sap.ui.export library.");
        },

        onNavBack: function () {
            this.getRouter().navTo("Dashboard", {}, true);
        }
    });
});
