sap.ui.define([
    "shopfloor/portal/controller/BaseController",
    "sap/m/MessageToast",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator"
], function (BaseController, MessageToast, Filter, FilterOperator) {
    "use strict";

    return BaseController.extend("shopfloor.portal.controller.Login", {

        onInit: function () {
            // Check if remember me has user
            var sStoredUser = localStorage.getItem("sfpRememberUser");
            if (sStoredUser) {
                this.byId("userIdInput").setValue(sStoredUser);
                this.byId("rememberMeCheck").setSelected(true);
            }
        },

        onLogin: function () {
            var sUserId = this.byId("userIdInput").getValue();
            var sPassword = this.byId("passwordInput").getValue();
            var bRememberMe = this.byId("rememberMeCheck").getSelected();

            if (!sUserId || !sPassword) {
                MessageToast.show("Please enter User ID and Password.");
                return;
            }

            this.showBusyIndicator();

            // Try OData Model first
            var oModel = this.getModel();
            if (oModel && typeof oModel.read === "function") {
                var aFilters = [
                    new Filter("Userid", FilterOperator.EQ, sUserId),
                    new Filter("Password", FilterOperator.EQ, sPassword)
                ];
                oModel.read("/LoginSet", {
                    filters: aFilters,
                    success: function (oData) {
                        this.hideBusyIndicator();
                        if (oData && oData.results && oData.results.length > 0) {
                            var oResult = oData.results[0];
                            if (oResult.Message === "Login Success" || oResult.Message === "") {
                                this._handleLoginSuccess(sUserId, bRememberMe);
                            } else {
                                MessageToast.show(oResult.Message || "Login Failed.");
                            }
                        } else {
                            MessageToast.show("Invalid User ID or Password.");
                        }
                    }.bind(this),
                    error: function () {
                        // Fallback to mock data for demo safety
                        this._checkMockLogin(sUserId, sPassword, bRememberMe);
                    }.bind(this)
                });
            } else {
                // If it's not an OData model, just use mock data directly
                this._checkMockLogin(sUserId, sPassword, bRememberMe);
            }
        },

        _checkMockLogin: function(sUserId, sPassword, bRememberMe) {
            var oMockModel = this.getModel("mock");
            if (!oMockModel) {
                this.hideBusyIndicator();
                MessageToast.show("Login failed. No mock data available.");
                return;
            }
            
            var aUsers = oMockModel.getProperty("/LoginSet");
            var bValid = aUsers.some(function(u) {
                return u.Userid === sUserId && u.Password === sPassword;
            });

            this.hideBusyIndicator();

            if (bValid) {
                this._handleLoginSuccess(sUserId, bRememberMe);
            } else {
                MessageToast.show("Invalid User ID or Password.");
            }
        },

        _handleLoginSuccess: function(sUserId, bRememberMe) {
            sessionStorage.setItem("sfpUser", sUserId);
            
            if (bRememberMe) {
                localStorage.setItem("sfpRememberUser", sUserId);
            } else {
                localStorage.removeItem("sfpRememberUser");
            }
            
            this.getRouter().navTo("Dashboard", {}, true);
        }
    });
});
