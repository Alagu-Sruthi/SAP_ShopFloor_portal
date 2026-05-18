sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/core/UIComponent",
    "sap/m/MessageToast",
    "sap/m/MessageBox",
    "shopfloor/portal/utils/formatter",
    "sap/ui/core/routing/History"
], function (Controller, UIComponent, MessageToast, MessageBox, formatter, History) {
    "use strict";

    return Controller.extend("shopfloor.portal.controller.BaseController", {
        formatter: formatter,

        getRouter: function () {
            return UIComponent.getRouterFor(this);
        },

        getModel: function (sName) {
            return this.getView().getModel(sName);
        },

        setModel: function (oModel, sName) {
            return this.getView().setModel(oModel, sName);
        },

        getResourceBundle: function () {
            return this.getOwnerComponent().getModel("i18n").getResourceBundle();
        },

        showToast: function (sMessage) {
            MessageToast.show(sMessage);
        },
        
        showBusyIndicator: function() {
            if (!this._oBusyDialog) {
                this._oBusyDialog = sap.ui.xmlfragment("shopfloor.portal.fragment.BusyDialog", this);
                this.getView().addDependent(this._oBusyDialog);
            }
            this._oBusyDialog.open();
        },
        
        hideBusyIndicator: function() {
            if (this._oBusyDialog) {
                this._oBusyDialog.close();
            }
        },

        onNavBack: function() {
            var oHistory = History.getInstance();
            var sPreviousHash = oHistory.getPreviousHash();

            if (sPreviousHash !== undefined) {
                window.history.go(-1);
            } else {
                this.getRouter().navTo("Dashboard", {}, true);
            }
        }
    });
});
