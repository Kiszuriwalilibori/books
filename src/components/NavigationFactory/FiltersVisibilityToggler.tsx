import * as React from "react";
import { useDispatch, useSelector } from "react-redux";
import debounce from "lodash/debounce";

import { toggleFiltersVisibility } from "store/actionCreators";
import { areFiltersVisibleSelector } from "store/selectors";

const FiltersVisibilityToggler = (): JSX.Element => {
    const dispatch = useDispatch();
    const areFiltersVisible = useSelector(areFiltersVisibleSelector);

    // eslint-disable-next-line react-hooks/exhaustive-deps
    const handleClick = React.useCallback(
        debounce(() => {
            dispatch(toggleFiltersVisibility());
        }, 200),
        [dispatch]
    );

    return (
        <button className="button button--ok button--long" onClick={handleClick} aria-expanded={areFiltersVisible} aria-controls="FiltrationArea">
            Ukryj/pokaż filtry
        </button>
    );
};

export default FiltersVisibilityToggler;
