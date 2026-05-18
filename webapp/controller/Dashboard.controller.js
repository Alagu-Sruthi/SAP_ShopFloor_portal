sap.ui.define([
    "shopfloor/portal/controller/BaseController"
], function (BaseController) {
    "use strict";

    return BaseController.extend("shopfloor.portal.controller.Dashboard", {

        onInit: function () {
            var oTrendChart = this.byId("trendChart");
            if (oTrendChart) {
                oTrendChart.setVizProperties({
                    plotArea: {
                        colorPalette: d3.scale.category20().range()
                    },
                    title: { visible: false },
                    legend: { title: { visible: false } }
                });
            }

            var oComparisonChart = this.byId("comparisonChart");
            if (oComparisonChart) {
                oComparisonChart.setVizProperties({
                    plotArea: {
                        colorPalette: ['#1890ff', '#2b7c2b']
                    },
                    title: { visible: false },
                    legend: { title: { visible: false } }
                });
            }
        },

        onTilePress: function (sRoute) {
            this.getRouter().navTo(sRoute);
        }
    });
});
