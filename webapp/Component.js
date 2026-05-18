sap.ui.define([
    "sap/ui/core/UIComponent",
    "sap/ui/Device",
    "shopfloor/portal/model/models",
    "shopfloor/portal/controller/ErrorHandler"
], function (UIComponent, Device, models, ErrorHandler) {
    "use strict";

    return UIComponent.extend("shopfloor.portal.Component", {

        metadata: {
            manifest: "json"
        },

        init: function () {
            // call the base component's init function
            UIComponent.prototype.init.apply(this, arguments);

            // initialize the error handler with the component
            this._oErrorHandler = new ErrorHandler(this);

            // set the device model
            this.setModel(models.createDeviceModel(), "device");

            // set mock data model as fallback
            var oMockModel = models.createMockModel();
            this.setModel(oMockModel, "mock");

            // check session and route accordingly before initializing router
            var sUser = sessionStorage.getItem("sfpUser");
            var oRouter = this.getRouter();
            
            // initialize router
            oRouter.initialize();
            
            // Custom logic for route validation based on session
            oRouter.attachRouteMatched(function(oEvent) {
                var sRouteName = oEvent.getParameter("name");
                var sSessionUser = sessionStorage.getItem("sfpUser");
                
                if (!sSessionUser && sRouteName !== "Login") {
                    oRouter.navTo("Login", {}, true);
                } else if (sSessionUser && sRouteName === "Login") {
                    oRouter.navTo("Dashboard", {}, true);
                }
            });
        },

        destroy: function () {
            if (this._oErrorHandler) {
                this._oErrorHandler.destroy();
            }
            UIComponent.prototype.destroy.apply(this, arguments);
        }
    });
});
