sap.ui.define([
    "shopfloor/portal/controller/BaseController",
    "sap/ui/core/Core"
], function (BaseController, Core) {
    "use strict";

    return BaseController.extend("shopfloor.portal.controller.App", {

        onInit: function () {
            this._bDarkMode = false;
        },

        onSideNavButtonPress: function () {
            var oToolPage = this.byId("toolPage");
            oToolPage.setSideExpanded(!oToolPage.getSideExpanded());
        },

        onThemeToggle: function () {
            this._bDarkMode = !this._bDarkMode;
            var sTheme = this._bDarkMode ? "sap_horizon_dark" : "sap_horizon";
            Core.applyTheme(sTheme);
        },

        onItemSelect: function (oEvent) {
            var oItem = oEvent.getParameter("item");
            var sKey = oItem.getKey();
            this.getRouter().navTo(sKey);
        },

        onLogout: function () {
            sessionStorage.removeItem("sfpUser");
            this.getRouter().navTo("Login", {}, true);
        }
    });
});
